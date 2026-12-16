// Hiệu ứng toàn trang, gắn một lần và tự áp dụng lại sau mỗi lần chuyển trang:
// - [data-reveal]: hiện dần khi cuộn tới (giá trị = độ trễ ms)
// - .card-link / .spot: vệt sáng theo con trỏ (CSS đọc --mx, --my)
// - [data-tilt]: nghiêng 3D theo con trỏ, có quán tính
// - [data-magnetic]: nút "hút" nhẹ về phía con trỏ
// - #cursor-glow: quầng sáng mềm đi theo chuột
// Chỉ chạy hiệu ứng chuột trên máy có chuột; tắt khi người dùng bấm nút tắt hiệu ứng.

const fine = matchMedia('(hover: hover) and (pointer: fine)');
import { motionOff } from '../lib/motion';
const reduce = { get matches() { return motionOff(); } };

// ——— Hiện dần khi cuộn ———
let io: IntersectionObserver | null = null;
function setupReveal() {
  io?.disconnect();
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)');
  if (reduce.matches || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        const d = Number(el.dataset.reveal) || 0;
        if (d) el.style.transitionDelay = `${d}ms`;
        el.classList.add('is-in');
        io?.unobserve(el);
        // bỏ độ trễ sau khi hiện để hover/nhấn không bị chậm
        setTimeout(() => (el.style.transitionDelay = ''), d + 900);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  els.forEach((el) => io!.observe(el));
}

// ——— Nghiêng 3D ———
type Tilt = { rx: number; ry: number; tx: number; ty: number; raf: number };
const tilts = new WeakMap<HTMLElement, Tilt>();
function tiltStep(el: HTMLElement) {
  const s = tilts.get(el)!;
  s.rx += (s.tx - s.rx) * 0.12;
  s.ry += (s.ty - s.ry) * 0.12;
  el.style.transform = `perspective(900px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
  if (Math.abs(s.tx - s.rx) > 0.01 || Math.abs(s.ty - s.ry) > 0.01) s.raf = requestAnimationFrame(() => tiltStep(el));
  else {
    s.raf = 0;
    if (s.tx === 0 && s.ty === 0) el.style.transform = '';
  }
}
function tiltTo(el: HTMLElement, tx: number, ty: number) {
  let s = tilts.get(el);
  if (!s) tilts.set(el, (s = { rx: 0, ry: 0, tx: 0, ty: 0, raf: 0 }));
  s.tx = tx;
  s.ty = ty;
  if (!s.raf) s.raf = requestAnimationFrame(() => tiltStep(el));
}

let tiltEl: HTMLElement | null = null;
let magEl: HTMLElement | null = null;
let glow: HTMLElement | null = null;
const g = { x: innerWidth / 2, y: innerHeight / 3, tx: innerWidth / 2, ty: innerHeight / 3, raf: 0 };
function glowStep() {
  g.x += (g.tx - g.x) * 0.14;
  g.y += (g.ty - g.y) * 0.14;
  if (glow) glow.style.transform = `translate3d(${g.x}px, ${g.y}px, 0)`;
  g.raf = Math.abs(g.tx - g.x) + Math.abs(g.ty - g.y) > 0.5 ? requestAnimationFrame(glowStep) : 0;
}

function onMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return;
  const target = e.target as Element;

  const spot = target.closest?.<HTMLElement>('.card-link, .spot');
  if (spot) {
    const r = spot.getBoundingClientRect();
    spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
    spot.style.setProperty('--my', `${e.clientY - r.top}px`);
  }

  if (reduce.matches) return;

  glow ??= document.getElementById('cursor-glow');
  if (glow) {
    glow.classList.add('on');
    g.tx = e.clientX;
    g.ty = e.clientY;
    if (!g.raf) g.raf = requestAnimationFrame(glowStep);
  }

  const t = target.closest?.<HTMLElement>('[data-tilt]') ?? null;
  if (tiltEl && tiltEl !== t) tiltTo(tiltEl, 0, 0);
  tiltEl = t;
  if (t) {
    const r = t.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    const max = Number(t.dataset.tilt) || 8;
    tiltTo(t, -py * max, px * max);
  }

  const m = target.closest?.<HTMLElement>('[data-magnetic]') ?? null;
  if (magEl && magEl !== m) {
    magEl.style.transform = '';
    magEl.classList.remove('magnet-on');
  }
  magEl = m;
  if (m) {
    const r = m.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    m.classList.add('magnet-on');
    m.style.transform = `translate3d(${dx * 0.18}px, ${dy * 0.28}px, 0)`;
  }
}

function onLeaveWindow() {
  if (tiltEl) tiltTo(tiltEl, 0, 0);
  if (magEl) magEl.style.transform = '';
  tiltEl = magEl = null;
  glow?.classList.remove('on');
}

if (fine.matches) {
  document.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeaveWindow);
}

document.addEventListener('astro:page-load', () => {
  tiltEl = magEl = null;
  setupReveal();
});
document.addEventListener('astro:before-swap', () => io?.disconnect());
(window as unknown as { __fx?: boolean }).__fx = true;
// Script module có thể chạy sau sự kiện page-load đầu tiên: tự khởi động luôn
setupReveal();

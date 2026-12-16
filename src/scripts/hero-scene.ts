// Cảnh 3D ở phần mở đầu trang chủ (Three.js):
// ba tờ đề thật (bấm vào để mở đề), một đồng hồ bấm giờ có kim giây chạy đúng giờ,
// cây bút chì và bụi sáng lơ lửng. Cả cảnh nghiêng theo chuột (hoặc độ nghiêng điện thoại),
// tờ đề nổi lên khi rê chuột, và tách ra dần khi cuộn trang.
// Chỉ vẽ khi khung đang hiện trên màn hình; tắt hiệu ứng → vẽ một khung tĩnh.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { motionOff, MOTION_EVENT } from '../lib/motion';

export interface PaperData {
  ten: string;
  ky: string;
  mau: string;
  phut: number;
  href: string;
}

const FONT = '"Be Vietnam Pro", system-ui, sans-serif';
const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Vẽ mặt tờ đề lên canvas để làm texture */
function paperTexture(p: PaperData, k: number, maxAniso: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 1414;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#ececf5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const pad = 86;
  ctx.fillStyle = p.mau;
  ctx.beginPath();
  ctx.arc(pad + 14, 118, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#55557a';
  ctx.font = `600 34px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(p.ky, pad + 44, 120);
  ctx.textAlign = 'right';
  ctx.fillText(`${p.phut} phút`, W - pad, 120);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#16162a';
  ctx.font = `800 70px ${FONT}`;
  ctx.textBaseline = 'alphabetic';
  const lines = wrap(ctx, p.ten, W - pad * 2).slice(0, 3);
  lines.forEach((l, i) => ctx.fillText(l, pad, 250 + i * 86));
  let y = 250 + lines.length * 86 + 40;

  const bar = (w: number) => {
    ctx.fillStyle = 'rgba(22,22,42,0.09)';
    roundRect(ctx, pad, y, (W - pad * 2) * w, 22, 11);
    ctx.fill();
    y += 50;
  };
  [1, 0.86, 0.93, 0.62].forEach(bar);
  y += 20;

  // Ô đáp án A B C D, một ô đã tô
  const cw = (W - pad * 2 - 3 * 22) / 4;
  ['A', 'B', 'C', 'D'].forEach((ch, j) => {
    const x = pad + j * (cw + 22);
    const on = j === (k + 1) % 4;
    ctx.fillStyle = on ? p.mau : 'rgba(22,22,42,0.07)';
    roundRect(ctx, x, y, cw, 78, 18);
    ctx.fill();
    ctx.fillStyle = on ? '#ffffff' : '#55557a';
    ctx.font = `700 34px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, x + cw / 2, y + 41);
  });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  y += 130;
  [0.95, 0.7, 0.88, 0.5].forEach(bar);

  ctx.fillStyle = 'rgba(22,22,42,0.38)';
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText('Bấm để mở đề  →', pad, H - 96);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function dialTexture(): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, '#1d1a3a');
  g.addColorStop(1, '#0b0b16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.translate(S / 2, S / 2);
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    ctx.save();
    ctx.rotate((i / 60) * Math.PI * 2);
    ctx.fillStyle = major ? '#f4f4f8' : 'rgba(244,244,248,0.35)';
    ctx.fillRect(-(major ? 6 : 3), -S / 2 + 46, major ? 12 : 6, major ? 56 : 30);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(244,244,248,0.85)';
  ctx.font = `700 64px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = S / 2 - 170;
    ctx.fillText(String(i * 5 || 60), Math.sin(a) * r, -Math.cos(a) * r);
  }
  ctx.fillStyle = '#a78bfa';
  ctx.font = `700 46px ${FONT}`;
  ctx.fillText('ÔN THI', 0, 150);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function dotTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

interface Actor {
  obj: THREE.Object3D;
  base: THREE.Vector3;
  rot: THREE.Euler;
  delay: number;
  phase: number;
  lift: number; // 0..1 khi rê chuột lên tờ đề
  spread: THREE.Vector3; // hướng tách ra khi cuộn
}

const v3 = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const eu = (a: number[]) => new THREE.Euler(a[0], a[1], a[2]);

export async function mountHeroScene(host: HTMLElement, papers: PaperData[], go: (href: string) => void): Promise<() => void> {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  try {
    await Promise.all([document.fonts.load(`800 70px ${FONT}`), document.fonts.load(`600 34px ${FONT}`), document.fonts.load(`700 34px ${FONT}`)]);
  } catch {}

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 5, 6);
  scene.add(key);
  const rimViolet = new THREE.PointLight(0x7c5cff, 40, 20, 1.6);
  rimViolet.position.set(-4, 1.5, 2.5);
  const rimIce = new THREE.PointLight(0x22d3ee, 30, 20, 1.6);
  rimIce.position.set(4, -2, 2.5);
  const rimRose = new THREE.PointLight(0xff4d8d, 18, 16, 1.6);
  rimRose.position.set(0.5, 3.5, -1.5);
  scene.add(rimViolet, rimIce, rimRose);

  const root = new THREE.Group();
  scene.add(root);
  const actors: Actor[] = [];
  const disposables: { dispose: () => void }[] = [envTex, pmrem];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // ——— Tờ đề: tấm phẳng cong nhẹ như giấy thật ———
  const PW = 2.2;
  const PH = 3.04;
  const paperGeo = new THREE.PlaneGeometry(PW, PH, 28, 1);
  const pos = paperGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (PW / 2);
    pos.setZ(i, -0.1 * x * x);
  }
  paperGeo.computeVertexNormals();
  const backMat = new THREE.MeshStandardMaterial({ color: 0xdedeea, roughness: 0.7, side: THREE.BackSide });
  disposables.push(paperGeo, backMat);

  const layout = [
    { p: [-1.15, -0.25, -0.7], r: [0.05, 0.3, 0.16], s: [-0.9, -0.3, -0.3] },
    { p: [0.75, 0.0, -0.1], r: [-0.04, -0.22, -0.1], s: [0.9, 0.15, 0] },
    { p: [-0.15, 0.3, 0.55], r: [0.08, 0.06, 0.03], s: [0, 0.55, 0.6] },
  ];
  const paperMeshes: THREE.Mesh[] = [];
  papers.slice(0, 3).forEach((p, k) => {
    const L = layout[k];
    const tex = paperTexture(p, k, maxAniso);
    // toneMapped: false giữ giấy trắng và chữ đậm, không bị bộ lọc màu làm xám
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0, toneMapped: false });
    disposables.push(tex, mat);
    const g = new THREE.Group();
    const front = new THREE.Mesh(paperGeo, mat);
    front.userData.href = p.href;
    g.add(front, new THREE.Mesh(paperGeo, backMat));
    g.scale.setScalar(0.86);
    root.add(g);
    paperMeshes.push(front);
    actors.push({ obj: g, base: v3(L.p), rot: eu(L.r), delay: 0.15 + k * 0.14, phase: k * 2.1, lift: 0, spread: v3(L.s) });
  });

  // ——— Đồng hồ bấm giờ ———
  const watch = new THREE.Group();
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xf1f1f6, metalness: 1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 });
  const violetMetal = new THREE.MeshPhysicalMaterial({ color: 0x7c5cff, metalness: 0.85, roughness: 0.25, clearcoat: 1, emissive: 0x2a1a7a, emissiveIntensity: 0.35 });
  const dial = dialTexture();
  const dialMat = new THREE.MeshStandardMaterial({ map: dial, roughness: 0.35 });
  const handRose = new THREE.MeshStandardMaterial({ color: 0xff4d8d, emissive: 0xff4d8d, emissiveIntensity: 0.6, roughness: 0.3 });
  const handWhite = new THREE.MeshStandardMaterial({ color: 0xf4f4f8, roughness: 0.3, metalness: 0.4 });
  disposables.push(metal, violetMetal, dial, dialMat, handRose, handWhite);

  const bodyGeo = new THREE.CylinderGeometry(1, 1, 0.34, 72);
  const body = new THREE.Mesh(bodyGeo, metal);
  body.rotation.x = Math.PI / 2;
  const bezelGeo = new THREE.TorusGeometry(1, 0.1, 24, 96);
  const bezel = new THREE.Mesh(bezelGeo, violetMetal);
  bezel.position.z = 0.17;
  const faceGeo = new THREE.CircleGeometry(0.9, 72);
  const face = new THREE.Mesh(faceGeo, dialMat);
  face.position.z = 0.175;
  const secGeo = new THREE.BoxGeometry(0.035, 0.82, 0.02);
  secGeo.translate(0, 0.3, 0);
  const sec = new THREE.Mesh(secGeo, handRose);
  sec.position.z = 0.2;
  const minGeo = new THREE.BoxGeometry(0.06, 0.56, 0.02);
  minGeo.translate(0, 0.22, 0);
  const min = new THREE.Mesh(minGeo, handWhite);
  min.position.z = 0.19;
  const capGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 24);
  const cap = new THREE.Mesh(capGeo, handRose);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.22;
  const crownGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.22, 24);
  const crown = new THREE.Mesh(crownGeo, violetMetal);
  crown.position.y = 1.15;
  const loopGeo = new THREE.TorusGeometry(0.2, 0.05, 16, 48);
  const ring = new THREE.Mesh(loopGeo, metal);
  ring.position.y = 1.42;
  watch.add(body, bezel, face, sec, min, cap, crown, ring);
  disposables.push(bodyGeo, bezelGeo, faceGeo, secGeo, minGeo, capGeo, crownGeo, loopGeo);
  watch.scale.setScalar(0.6);
  root.add(watch);
  actors.push({ obj: watch, base: v3([1.85, 1.45, 1.2]), rot: eu([0.15, -0.35, 0.12]), delay: 0.55, phase: 4.2, lift: 0, spread: v3([0.8, 0.7, 0.4]) });

  // ——— Bút chì ———
  const pencil = new THREE.Group();
  const pBodyMat = new THREE.MeshPhysicalMaterial({ color: 0x2a2450, roughness: 0.35, clearcoat: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xe9cfa6, roughness: 0.8 });
  const leadMat = new THREE.MeshStandardMaterial({ color: 0x1a1a24, roughness: 0.5 });
  const ferruleMat = new THREE.MeshPhysicalMaterial({ color: 0x22d3ee, metalness: 0.9, roughness: 0.25 });
  const eraserMat = new THREE.MeshStandardMaterial({ color: 0xff7aa8, roughness: 0.9 });
  const pBodyGeo = new THREE.CylinderGeometry(0.1, 0.1, 2.4, 6);
  const tipGeo = new THREE.ConeGeometry(0.1, 0.36, 6);
  tipGeo.rotateZ(Math.PI);
  tipGeo.translate(0, -1.38, 0);
  const leadGeo = new THREE.ConeGeometry(0.035, 0.12, 12);
  leadGeo.rotateZ(Math.PI);
  leadGeo.translate(0, -1.6, 0);
  const ferGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.22, 24);
  ferGeo.translate(0, 1.31, 0);
  const eraGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.18, 24);
  eraGeo.translate(0, 1.51, 0);
  pencil.add(new THREE.Mesh(pBodyGeo, pBodyMat), new THREE.Mesh(tipGeo, woodMat), new THREE.Mesh(leadGeo, leadMat), new THREE.Mesh(ferGeo, ferruleMat), new THREE.Mesh(eraGeo, eraserMat));
  disposables.push(pBodyMat, woodMat, leadMat, ferruleMat, eraserMat, pBodyGeo, tipGeo, leadGeo, ferGeo, eraGeo);
  pencil.scale.setScalar(0.72);
  root.add(pencil);
  actors.push({ obj: pencil, base: v3([-1.4, -1.5, 1.3]), rot: eu([0.4, 0.2, -1.05]), delay: 0.7, phase: 1.3, lift: 0, spread: v3([-0.8, -0.6, 0.3]) });

  // ——— Bụi sáng ———
  const N = innerWidth < 768 ? 160 : 280;
  const ptsGeo = new THREE.BufferGeometry();
  const arr = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const palette = [new THREE.Color(0x7c5cff), new THREE.Color(0x22d3ee), new THREE.Color(0xff7aa8), new THREE.Color(0xffffff)];
  for (let i = 0; i < N; i++) {
    arr[i * 3] = (Math.random() - 0.5) * 9;
    arr[i * 3 + 1] = (Math.random() - 0.5) * 6;
    arr[i * 3 + 2] = (Math.random() - 0.5) * 5 - 0.5;
    const c = palette[i % palette.length];
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  ptsGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  ptsGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = dotTexture();
  const ptsMat = new THREE.PointsMaterial({ size: 0.075, map: dot, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(ptsGeo, ptsMat);
  scene.add(points);
  disposables.push(ptsGeo, dot, ptsMat);

  host.appendChild(canvas);

  // ——— Kích thước ———
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // khung hẹp (điện thoại) thì lùi máy quay để vẫn thấy đủ cảnh
    camera.position.z = camera.aspect < 1.1 ? 9 * (1.1 / Math.max(camera.aspect, 0.6)) : 8.4;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(() => {
    resize();
    if (motionOff()) frame(performance.now(), true);
  });

  // ——— Tương tác ———
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const ndc = new THREE.Vector2(9, 9);
  const ray = new THREE.Raycaster();
  let hovered: THREE.Mesh | null = null;

  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 2 - 1;
    const py = ((e.clientY - r.top) / r.height) * 2 - 1;
    const inside = px >= -1 && px <= 1 && py >= -1 && py <= 1;
    // ở ngoài khung vẫn nghiêng nhẹ theo chuột; trong khung thì nghiêng đầy đủ
    look.tx = inside ? px : Math.max(-1, Math.min(1, px / 3));
    look.ty = inside ? py : Math.max(-1, Math.min(1, py / 3));
    if (inside && e.pointerType === 'mouse') ndc.set(px, -py);
    else ndc.set(9, 9);
  };
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    look.tx = Math.max(-1, Math.min(1, e.gamma / 30));
    look.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  };
  const onClick = (e: MouseEvent) => {
    // chạm trên điện thoại: tự tìm tờ đề dưới ngón tay
    const r = host.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(paperMeshes, false)[0];
    const href = hit?.object.userData.href as string | undefined;
    if (href) go(href);
  };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('deviceorientation', onTilt, { passive: true });
  host.addEventListener('click', onClick);

  // ——— Vẽ ———
  const t0 = performance.now();
  let raf = 0;
  let visible = true;

  function frame(now: number, still: boolean) {
    const t = still ? 99 : (now - t0) / 1000;
    const scroll = clamp01(scrollY / Math.max(400, host.clientHeight * 1.3));

    look.x += ((still ? 0 : look.tx) - look.x) * (still ? 1 : 0.06);
    look.y += ((still ? 0 : look.ty) - look.y) * (still ? 1 : 0.06);
    const idle = still ? 0 : Math.sin(t * 0.35) * 0.08;
    root.rotation.y = look.x * 0.42 + idle;
    root.rotation.x = look.y * 0.26 + scroll * 0.35;
    // cuộn xuống: cảnh trôi chậm hơn trang (chiều sâu) thay vì bay ra khỏi khung
    root.position.y = -scroll * 1.1;

    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(paperMeshes, false)[0];
    const next = (hit?.object as THREE.Mesh | undefined) ?? null;
    if (next !== hovered) {
      hovered = next;
      host.style.cursor = hovered ? 'pointer' : '';
    }

    for (const a of actors) {
      const e = still ? 1 : easeOutExpo(clamp01((t - a.delay) / 1.4));
      const isHovered = hovered !== null && a.obj.children.includes(hovered);
      a.lift += ((isHovered ? 1 : 0) - a.lift) * (still ? 1 : 0.12);
      const bob = still ? 0 : Math.sin(t * 0.9 + a.phase) * 0.09;
      a.obj.position.set(
        a.base.x + a.spread.x * scroll * 1.3,
        a.base.y + bob + a.spread.y * scroll * 0.9 + a.lift * 0.12 - (1 - e) * 4.5,
        a.base.z + a.spread.z * scroll + a.lift * 0.55 - (1 - e) * 3,
      );
      a.obj.rotation.set(
        a.rot.x + (1 - e) * 0.9 + (still ? 0 : Math.sin(t * 0.6 + a.phase) * 0.04),
        a.rot.y * (1 - a.lift * 0.6) - (1 - e) * 0.6,
        a.rot.z * (1 - a.lift * 0.5) + (1 - e) * 0.5,
      );
    }

    // kim đồng hồ chạy theo giờ thật
    const d = new Date();
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    sec.rotation.z = -(s / 60) * Math.PI * 2;
    min.rotation.z = -((d.getMinutes() + s / 60) / 60) * Math.PI * 2;

    points.rotation.y = still ? 0 : t * 0.02;
    points.position.y = still ? 0 : Math.sin(t * 0.25) * 0.15;

    renderer.render(scene, camera);
  }

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    frame(now, false);
  };

  const start = () => {
    cancelAnimationFrame(raf);
    if (motionOff()) frame(performance.now(), true);
    else raf = requestAnimationFrame(loop);
  };

  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px' });
  io.observe(host);
  addEventListener(MOTION_EVENT, start);
  const onScrollStill = () => {
    if (motionOff()) frame(performance.now(), true);
  };
  addEventListener('scroll', onScrollStill, { passive: true });

  resize();
  ro.observe(host);
  frame(performance.now(), motionOff());
  host.classList.add('is-3d');
  start();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    removeEventListener('pointermove', onMove);
    removeEventListener('deviceorientation', onTilt);
    removeEventListener(MOTION_EVENT, start);
    removeEventListener('scroll', onScrollStill);
    host.removeEventListener('click', onClick);
    disposables.forEach((x) => x.dispose());
    renderer.dispose();
    canvas.remove();
  };
}

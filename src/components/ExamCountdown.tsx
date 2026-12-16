import { useMotionOff } from '../lib/motion';
import { useEffect, useRef, useState } from 'react';
import { animate, AnimatePresence, motion } from 'motion/react';
import { Pencil, X } from 'lucide-react';
import { daysUntil } from '../lib/days';
import { DEFAULT_SETTINGS, SETTINGS_EVENT, getSettings, saveSettings, type Settings } from '../lib/settings';

const INTRO_KEY = 'studyweb.intro';

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
}

export default function ExamCountdown() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const numRef = useRef<HTMLSpanElement>(null);
  const reduce = useMotionOff();

  useEffect(() => {
    const sync = () => setSettings(getSettings());
    sync();
    setReady(true);
    window.addEventListener(SETTINGS_EVENT, sync);
    return () => window.removeEventListener(SETTINGS_EVENT, sync);
  }, []);

  const days = daysUntil(settings.ngayThi, new Date()) ?? 0;

  // Màn mở đầu: số ngày đếm lên — chỉ một lần mỗi phiên
  useEffect(() => {
    if (!ready || !numRef.current) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === '1';
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {}
    if (reduce || seen || days === 0) {
      numRef.current.textContent = String(days);
      return;
    }
    const controls = animate(0, days, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (numRef.current) numRef.current.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [ready, days, reduce]);

  return (
    <div className="relative flex h-full flex-col justify-between gap-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.95rem] text-[var(--muted)]">{ready ? `Hôm nay, ${new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' })}` : ' '}</p>
        <button type="button" onClick={() => setEditing(true)} className="press btn-ghost -mt-1 -mr-1 flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.85rem]" aria-label="Sửa kỳ thi và ngày thi">
          <Pencil className="size-3.5" /> Sửa
        </button>
      </div>

      <div>
        <p className="flex items-end gap-3 leading-none">
          <span ref={numRef} className="text-gradient tabular text-[clamp(6rem,26vw,11.5rem)] leading-[0.82] font-extrabold tracking-[-0.06em]" aria-hidden="true">
            {ready ? days : ''}
          </span>
          <span className="pb-[0.6em] text-[clamp(1.1rem,3.6vw,1.6rem)] font-semibold tracking-[-0.02em]">ngày</span>
        </p>
        <h2 className="mt-4 text-[clamp(1.35rem,4.2vw,2.1rem)] leading-tight font-bold tracking-[-0.03em]">
          {ready ? (days > 0 ? `nữa là tới ${settings.tenKyThi}` : `Hôm nay là ${settings.tenKyThi}. Chúc bạn làm bài thật tốt!`) : ' '}
        </h2>
        <p className="sr-only">{ready ? `Còn ${days} ngày nữa là tới ${settings.tenKyThi}` : ''}</p>
        <p className="mt-2 text-[0.92rem] text-[var(--muted)]">{ready ? `Ngày thi: ${formatDate(settings.ngayThi)}` : ' '}</p>
      </div>

      <AnimatePresence>
        {editing && <EditSheet initial={settings} onClose={() => setEditing(false)} />}
      </AnimatePresence>
    </div>
  );
}

function EditSheet({ initial, onClose }: { initial: Settings; onClose: () => void }) {
  const [ten, setTen] = useState(initial.tenKyThi);
  const [ngay, setNgay] = useState(initial.ngayThi);
  const reduce = useMotionOff();
  const valid = ten.trim() !== '' && /^\d{4}-\d{2}-\d{2}$/.test(ngay);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const presets: Settings[] = [
    { tenKyThi: 'Kỳ thi THPT 2027', ngayThi: '2027-06-11' },
    { tenKyThi: 'V-ACT 2027 đợt 1', ngayThi: '2027-04-04' },
    { tenKyThi: 'V-ACT 2027 đợt 2', ngayThi: '2027-05-23' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 backdrop-blur-sm md:items-center"
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby="sua-ky-thi"
        initial={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
        transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          saveSettings({ tenKyThi: ten, ngayThi: ngay });
          onClose();
        }}
        className="w-full max-w-md rounded-t-[2rem] border border-[var(--line)] bg-[var(--bg)] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl md:rounded-[2rem]"
      >
        <div className="flex items-center justify-between">
          <h2 id="sua-ky-thi" className="text-[1.3rem] font-bold tracking-[-0.02em]">
            Bạn đang ôn cho kỳ thi nào?
          </h2>
          <button type="button" onClick={onClose} className="press grid size-10 place-items-center rounded-full hover:bg-[var(--surface-strong)]" aria-label="Đóng">
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.tenKyThi}
              type="button"
              onClick={() => {
                setTen(p.tenKyThi);
                setNgay(p.ngayThi);
              }}
              className={`press h-10 rounded-full border px-3.5 text-[0.85rem] ${ten === p.tenKyThi ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]' : 'border-[var(--line)] text-[var(--muted)]'}`}
            >
              {p.tenKyThi}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[0.8rem] text-[var(--faint)]">Ngày gợi ý là dự kiến — sửa lại khi có lịch chính thức.</p>

        <label className="mt-5 block text-[0.88rem] font-medium">
          Tên kỳ thi
          <input value={ten} onChange={(e) => setTen(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-[1rem] outline-none focus:border-[var(--line-strong)]" />
        </label>
        <label className="mt-4 block text-[0.88rem] font-medium">
          Ngày thi
          <input type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-[1rem] outline-none focus:border-[var(--line-strong)]" />
        </label>

        <button type="submit" disabled={!valid} className="press btn-primary mt-6 h-13 w-full rounded-2xl text-[1rem] font-semibold disabled:opacity-40">
          Lưu
        </button>
      </motion.form>
    </motion.div>
  );
}

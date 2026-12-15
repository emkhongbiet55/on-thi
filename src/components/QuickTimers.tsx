import { useState } from 'react';
import { useTimer } from '../lib/useTimer';
import { isFinished } from '../lib/timer';

const PRESETS = [
  { phut: 150, ten: 'V-ACT' },
  { phut: 90, ten: 'THPT Toán' },
  { phut: 50, ten: 'Lý · Anh' },
];

/** Ô bấm giờ nhanh trên trang chủ. */
export default function QuickTimers() {
  const { state, now, start } = useTimer(1000);
  const [pending, setPending] = useState<(typeof PRESETS)[number] | null>(null);
  const active = state && !isFinished(state, now);

  const go = (p: (typeof PRESETS)[number]) => {
    if (active) setPending(p);
    else start(p.phut, `Bấm giờ ${p.ten} · ${p.phut} phút`);
  };

  if (pending) {
    return (
      <div className="flex h-full flex-col justify-center gap-3" role="group" aria-label="Xác nhận thay đồng hồ">
        <p className="text-[0.95rem]">Đang có đồng hồ chạy. Thay bằng {pending.phut} phút?</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setPending(null)} className="press btn-ghost h-11 flex-1 rounded-xl text-[0.9rem]">
            Thôi
          </button>
          <button
            type="button"
            onClick={() => {
              start(pending.phut, `Bấm giờ ${pending.ten} · ${pending.phut} phút`);
              setPending(null);
            }}
            className="press btn-primary h-11 flex-1 rounded-xl text-[0.9rem] font-semibold"
          >
            Thay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid flex-1 grid-cols-3 gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.phut}
          type="button"
          onClick={() => go(p)}
          className="press group flex aspect-square flex-col md:aspect-auto md:min-h-32 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-strong)]"
          aria-label={`Bấm giờ ${p.phut} phút (${p.ten})`}
        >
          <span className="tabular text-[clamp(1.6rem,6vw,2.1rem)] leading-none font-bold tracking-[-0.04em]">{p.phut}</span>
          <span className="mt-1 text-[0.72rem] text-[var(--muted)]">phút</span>
          <span className="mt-1.5 text-[0.75rem] font-medium text-[var(--muted)] group-hover:text-[var(--fg)]">{p.ten}</span>
        </button>
      ))}
    </div>
  );
}

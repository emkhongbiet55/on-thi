import { useState } from 'react';
import { Timer, Check } from 'lucide-react';
import { useTimer } from '../lib/useTimer';
import { isFinished } from '../lib/timer';

interface Props {
  minutes: number;
  label: string;
  examSlug?: string;
  className?: string;
}

export default function StartTimerButton({ minutes, label, examSlug, className = '' }: Props) {
  const { state, now, start } = useTimer(1000);
  const [asking, setAsking] = useState(false);

  const active = state && !isFinished(state, now);
  const isThis = active && examSlug && state.examSlug === examSlug;

  if (isThis) {
    return (
      <span className={`flex h-13 items-center justify-center gap-2 rounded-2xl border border-[var(--line)] px-5 text-[0.95rem] text-[var(--muted)] ${className}`}>
        <Check className="size-4 text-mint" /> Đang bấm giờ đề này
      </span>
    );
  }

  if (asking) {
    return (
      <div className={`flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--line)] p-2 pl-4 ${className}`} role="group" aria-label="Xác nhận thay đồng hồ">
        <span className="mr-auto text-[0.92rem]">Đang có đồng hồ khác. Thay bằng đồng hồ mới?</span>
        <button type="button" onClick={() => setAsking(false)} className="press btn-ghost h-11 rounded-xl px-4 text-[0.9rem]">
          Thôi
        </button>
        <button
          type="button"
          onClick={() => {
            start(minutes, label, examSlug);
            setAsking(false);
          }}
          className="press btn-primary h-11 rounded-xl px-4 text-[0.9rem] font-semibold"
        >
          Thay
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => (active ? setAsking(true) : start(minutes, label, examSlug))}
      className={`press btn-primary flex h-13 items-center justify-center gap-2 rounded-2xl px-6 text-[1rem] font-semibold ${className}`}
    >
      <Timer className="size-5" strokeWidth={2.3} />
      Bấm giờ {minutes} phút
    </button>
  );
}

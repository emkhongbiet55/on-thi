import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, Square, Maximize, Minimize, Volume2, VolumeX } from 'lucide-react';
import { useTimer } from '../lib/useTimer';
import { formatClock, isFinished, isPaused, isWarning, remainingMs } from '../lib/timer';
import { setSoundEnabled, soundEnabled } from '../lib/alarm';

const PRESETS = [
  { phut: 150, ten: 'V-ACT' },
  { phut: 90, ten: 'THPT Toán' },
  { phut: 50, ten: 'THPT Lý · Anh' },
];
const R = 140;
const C = 2 * Math.PI * R;

export default function FreeTimer() {
  const { state, now, start, pause, resume, add, stop } = useTimer();
  const [custom, setCustom] = useState('45');
  const [sound, setSound] = useState(true);
  const [full, setFull] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => setSound(soundEnabled()), []);
  useEffect(() => {
    const onFs = () => setFull(document.fullscreenElement === boxRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);
  useEffect(() => {
    if (!state) setConfirmStop(false);
  }, [state]);

  const live = state && !isFinished(state, now) ? state : null;
  const remaining = live ? remainingMs(live, now) : 0;
  const progress = live ? remaining / live.durationMs : 1;
  const warn = live ? isWarning(live, now) : false;
  const paused = live ? isPaused(live) : false;

  const customMin = Number(custom);
  const customOk = Number.isInteger(customMin) && customMin >= 1 && customMin <= 300;

  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await boxRef.current?.requestFullscreen();
    } catch {}
  };

  return (
    <div ref={boxRef} className={`flex flex-col items-center ${full ? 'h-full justify-center bg-[var(--bg)] p-6' : ''}`}>
      {/* Vòng tiến độ */}
      <div className="relative aspect-square w-[min(80vw,22rem)] md:w-[min(60vh,26rem)]">
        <div className={`pointer-events-none absolute inset-[12%] rounded-full blur-3xl transition-colors duration-500 ${warn ? 'bg-rose/25' : 'bg-violet/25'}`} aria-hidden="true" />
        <svg viewBox="0 0 320 320" className="relative size-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={warn ? '#ff4d8d' : '#7c5cff'} />
              <stop offset="100%" stopColor={warn ? '#ff8fb5' : '#22d3ee'} />
            </linearGradient>
          </defs>
          <circle cx="160" cy="160" r={R} fill="none" stroke="var(--line)" strokeWidth="14" />
          <circle
            cx="160"
            cy="160"
            r={R}
            fill="none"
            stroke="url(#ring)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 300ms linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`tabular text-[clamp(3rem,15vw,4.8rem)] leading-none font-extrabold tracking-[-0.05em] ${warn ? 'text-[#ff8fb5]' : ''}`} role="timer" aria-live="off">
            {live ? formatClock(remaining) : '0:00'}
          </span>
          <span className="mt-3 max-w-[14rem] truncate text-[0.9rem] text-[var(--muted)]">{live ? (paused ? 'Đang tạm dừng' : live.label) : 'Chọn thời gian bên dưới'}</span>
        </div>
      </div>

      {/* Điều khiển */}
      {live ? (
        confirmStop ? (
          <div className="mt-8 flex items-center gap-2">
            <span className="mr-2 text-[0.95rem]">Dừng hẳn đồng hồ?</span>
            <button type="button" onClick={() => setConfirmStop(false)} className="press btn-ghost h-12 rounded-2xl px-5">
              Thôi
            </button>
            <button type="button" onClick={stop} className="press h-12 rounded-2xl bg-rose px-5 font-semibold text-white">
              Dừng
            </button>
          </div>
        ) : (
          <div className="mt-8 flex items-center gap-3">
            <button type="button" onClick={() => setConfirmStop(true)} className="press btn-ghost grid size-14 place-items-center rounded-full" aria-label="Dừng">
              <Square className="size-5" fill="currentColor" />
            </button>
            <button type="button" onClick={paused ? resume : pause} className="press btn-primary grid size-20 place-items-center rounded-full" aria-label={paused ? 'Tiếp tục' : 'Tạm dừng'}>
              {paused ? <Play className="size-8 translate-x-0.5" fill="currentColor" /> : <Pause className="size-8" fill="currentColor" />}
            </button>
            <button type="button" onClick={() => add(5)} className="press btn-ghost grid size-14 place-items-center rounded-full" aria-label="Thêm 5 phút">
              <span className="flex items-center text-[0.9rem] font-semibold">
                <Plus className="size-4" />5
              </span>
            </button>
          </div>
        )
      ) : (
        <div className="mt-8 w-full max-w-md">
          <div className="grid grid-cols-3 gap-2.5">
            {PRESETS.map((p) => (
              <button key={p.phut} type="button" onClick={() => start(p.phut, `${p.ten} · ${p.phut} phút`)} className="press glass card-link flex flex-col items-center rounded-3xl py-4">
                <span className="tabular text-[1.9rem] leading-none font-bold tracking-[-0.04em]">{p.phut}</span>
                <span className="mt-1.5 text-[0.78rem] text-[var(--muted)]">{p.ten}</span>
              </button>
            ))}
          </div>
          <form
            className="glass mt-3 flex items-center gap-2 rounded-3xl p-2 pl-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (customOk) start(customMin, `Tự đặt · ${customMin} phút`);
            }}
          >
            <label htmlFor="phut-tu-dat" className="text-[0.95rem] text-[var(--muted)]">
              Tự đặt
            </label>
            <input
              id="phut-tu-dat"
              inputMode="numeric"
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(/\D/g, '').slice(0, 3))}
              className="tabular h-12 w-16 min-w-0 flex-1 rounded-xl bg-transparent text-center text-[1.3rem] font-bold outline-none"
              aria-describedby="phut-goi-y"
            />
            <span id="phut-goi-y" className="text-[0.95rem] text-[var(--muted)]">
              phút
            </span>
            <button type="submit" disabled={!customOk} className="press btn-primary ml-2 h-12 rounded-2xl px-5 font-semibold disabled:opacity-40">
              Bắt đầu
            </button>
          </form>
          {!customOk && custom !== '' && <p className="mt-2 text-center text-[0.85rem] text-rose">Chọn từ 1 đến 300 phút.</p>}
        </div>
      )}

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setSoundEnabled(!sound);
            setSound(!sound);
          }}
          aria-pressed={sound}
          className="press btn-ghost flex h-11 items-center gap-2 rounded-full px-4 text-[0.88rem]"
        >
          {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          {sound ? 'Chuông bật' : 'Chuông tắt'}
        </button>
        <button type="button" onClick={toggleFull} className="press btn-ghost flex h-11 items-center gap-2 rounded-full px-4 text-[0.88rem]">
          {full ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          {full ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
        </button>
      </div>
    </div>
  );
}

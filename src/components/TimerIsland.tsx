import { useMotionOff } from '../lib/motion';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play, Plus, Square, FileText, BellRing } from 'lucide-react';
import { useTimer } from '../lib/useTimer';
import { formatClock, isFinished, isPaused, isWarning, markAlarmed, remainingMs, saveTimer } from '../lib/timer';
import { installAudioUnlock, playAlarm, useWakeLock } from '../lib/alarm';
import { url } from '../lib/url';

const SPRING = { type: 'spring', bounce: 0.22, duration: 0.5 } as const;
const TITLE_PREFIX = /^⏱ [\d:]+ · /;

export default function TimerIsland() {
  const { state, now, pause, resume, add, stop } = useTimer();
  const [open, setOpen] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const reduce = useMotionOff();
  const ref = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState('');

  // Theo dõi trang hiện tại (đảo trang mềm qua ClientRouter không tải lại island)
  useEffect(() => {
    const sync = () => setPath(decodeURIComponent(location.pathname));
    sync();
    document.addEventListener('astro:page-load', sync);
    return () => document.removeEventListener('astro:page-load', sync);
  }, []);
  const onTimerPage = /\/bam-gio\/?$/.test(path);

  const remaining = state ? remainingMs(state, now) : 0;
  const finished = state ? isFinished(state, now) : false;
  const warning = state ? isWarning(state, now) : false;
  const paused = state ? isPaused(state) : false;
  const progress = state ? 1 - remaining / state.durationMs : 0;

  useWakeLock(!!state && !paused && !finished);

  // Chuông kêu được cả sau khi tải lại trang: mở khoá âm thanh ở lần chạm đầu tiên
  useEffect(() => installAudioUnlock(), []);

  // Báo hết giờ đúng một lần cho mỗi đồng hồ
  useEffect(() => {
    if (state && finished && !state.alarmed) {
      playAlarm();
      saveTimer(markAlarmed(state));
    }
  }, [state, finished]);

  // Hiện giờ còn lại trên tiêu đề tab
  useEffect(() => {
    const base = document.title.replace(TITLE_PREFIX, '');
    document.title = state && !finished ? `⏱ ${formatClock(remaining)} · ${base}` : base;
  }, [state, finished, remaining]);

  // Đóng khi bấm ra ngoài / Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setConfirmStop(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setConfirmStop(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!state) {
      setOpen(false);
      setConfirmStop(false);
    }
  }, [state]);

  const tone = finished ? 'done' : warning ? 'warn' : paused ? 'paused' : 'run';
  const dot = { run: 'bg-mint', paused: 'bg-amber-300', warn: 'bg-rose', done: 'bg-rose' }[tone];
  const onExamPage = !!state?.examSlug && path.includes(`/de-thi/${state.examSlug}`);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-[max(0.6rem,env(safe-area-inset-top))] z-50 flex justify-center px-3 md:top-auto md:bottom-6">
        <AnimatePresence>
          {state && !finished && !onTimerPage && (
            <motion.div
              ref={ref}
              key="island"
              layout={!reduce}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: -12 }}
              transition={SPRING}
              style={{ borderRadius: open ? 30 : 999 }}
              className={[
                'pointer-events-auto overflow-hidden text-white backdrop-blur-xl',
                'bg-[var(--island)] shadow-[0_18px_50px_-14px_rgb(0_0_0/0.8),inset_0_0_0_1px_rgb(255_255_255/0.09)]',
                tone === 'warn' ? 'shadow-[0_18px_50px_-14px_rgb(255_77_141/0.55),inset_0_0_0_1px_rgb(255_77_141/0.55)]' : '',
                open ? 'w-[min(22rem,calc(100vw-1.5rem))]' : '',
              ].join(' ')}
            >
              {!open ? (
                <motion.button
                  layout={!reduce ? 'position' : false}
                  type="button"
                  onClick={() => setOpen(true)}
                  aria-label={`Đồng hồ ${state.label}: còn ${formatClock(remaining)}${paused ? ', đang tạm dừng' : ''}. Bấm để mở`}
                  className="press flex h-11 items-center gap-2.5 pl-3.5 pr-4"
                >
                  <span className={`relative size-2 rounded-full ${dot}`}>
                    {tone === 'run' || tone === 'warn' ? <span className={`absolute inset-0 animate-ping rounded-full ${dot} opacity-60`} /> : null}
                  </span>
                  <span className={`tabular text-[1.05rem] font-semibold tracking-[-0.01em] ${tone === 'warn' ? 'text-[#ff8fb5]' : ''}`}>{formatClock(remaining)}</span>
                  <span className="hidden max-w-[12rem] truncate text-[0.82rem] text-white/55 sm:block">{state.label}</span>
                </motion.button>
              ) : (
                <motion.div layout={!reduce ? 'position' : false} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18, delay: 0.06 }} className="p-4 pt-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[0.85rem] text-white/60">{state.label}</p>
                    <span className="shrink-0 text-[0.75rem] text-white/45">{paused ? 'Đang tạm dừng' : 'Đang chạy'}</span>
                  </div>
                  <p className={`tabular mt-1 text-[3.1rem] leading-none font-bold tracking-[-0.04em] ${tone === 'warn' ? 'text-[#ff8fb5]' : ''}`} aria-live="off">
                    {formatClock(remaining)}
                  </p>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                    <div
                      className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#7c5cff,#22d3ee)] transition-transform duration-300 ease-linear"
                      style={{ transform: `scaleX(${Math.min(1, Math.max(0, progress))})` }}
                    />
                  </div>

                  {confirmStop ? (
                    <div className="mt-4 flex items-center gap-2">
                      <p className="mr-auto text-[0.9rem] text-white/80">Dừng hẳn đồng hồ?</p>
                      <button type="button" onClick={() => setConfirmStop(false)} className="press h-11 rounded-full bg-white/10 px-4 text-[0.9rem] font-medium">
                        Thôi
                      </button>
                      <button type="button" onClick={stop} className="press h-11 rounded-full bg-rose px-4 text-[0.9rem] font-semibold text-white">
                        Dừng
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <button type="button" onClick={paused ? resume : pause} className="press flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-white text-[0.88rem] font-semibold text-[#0e0e1a]">
                        {paused ? <Play className="size-4" fill="currentColor" /> : <Pause className="size-4" fill="currentColor" />}
                        {paused ? 'Tiếp tục' : 'Tạm dừng'}
                      </button>
                      <button type="button" onClick={() => add(5)} className="press flex h-12 items-center justify-center gap-1 rounded-2xl bg-white/10 text-[0.88rem] font-medium">
                        <Plus className="size-4" /> 5 phút
                      </button>
                      <button type="button" onClick={() => setConfirmStop(true)} className="press flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-white/10 text-[0.88rem] font-medium">
                        <Square className="size-3.5" fill="currentColor" /> Dừng
                      </button>
                    </div>
                  )}

                  {state.examSlug && !onExamPage && (
                    <a href={url(`de-thi/${state.examSlug}/`)} className="press mt-2 flex h-11 items-center justify-center gap-2 rounded-2xl text-[0.88rem] text-white/70 hover:text-white">
                      <FileText className="size-4" /> Mở lại đề đang làm
                    </a>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {state && finished && (
          <motion.div
            key="het-gio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-5 backdrop-blur-md"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="het-gio-title"
          >
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={SPRING}
              className="w-full max-w-sm rounded-[2rem] bg-[var(--island)] p-6 text-center text-white shadow-[0_30px_80px_-20px_rgb(255_77_141/0.5),inset_0_0_0_1px_rgb(255_255_255/0.1)]"
            >
              <div className="mx-auto grid size-16 place-items-center rounded-full bg-[linear-gradient(135deg,#ff4d8d,#7c5cff)]">
                <BellRing className="size-7" />
              </div>
              <h2 id="het-gio-title" className="mt-5 text-[2rem] leading-tight font-extrabold tracking-[-0.03em]">
                Hết giờ!
              </h2>
              <p className="mt-2 text-white/65">{state.label} · {Math.round(state.durationMs / 60_000)} phút</p>
              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button type="button" onClick={() => add(5)} className="press h-12 rounded-2xl bg-white/10 font-medium">
                  Thêm 5 phút
                </button>
                <button type="button" autoFocus onClick={stop} className="press h-12 rounded-2xl bg-white font-semibold text-[#0e0e1a]">
                  Xong
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

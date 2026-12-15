import { useCallback, useEffect, useState } from 'react';
import {
  TIMER_EVENT,
  TIMER_KEY,
  addTime,
  isPaused,
  loadTimer,
  pauseTimer,
  resumeTimer,
  saveTimer,
  startTimer,
  type TimerState,
} from './timer';
import { unlockAudio } from './alarm';

/** Đồng hồ dùng chung cho mọi component, đồng bộ qua localStorage + sự kiện. */
export function useTimer(tickMs = 250) {
  const [state, setState] = useState<TimerState | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const sync = () => {
      setState(loadTimer());
      setNow(Date.now());
    };
    sync();
    const onStorage = (e: StorageEvent) => e.key === TIMER_KEY && sync();
    window.addEventListener(TIMER_EVENT, sync);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.removeEventListener(TIMER_EVENT, sync);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  const running = state !== null && !isPaused(state);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), tickMs);
    return () => window.clearInterval(id);
  }, [running, tickMs]);

  const start = useCallback((minutes: number, label: string, examSlug?: string) => {
    unlockAudio();
    saveTimer(startTimer(Math.round(minutes * 60_000), label, Date.now(), examSlug));
  }, []);
  const pause = useCallback(() => {
    const s = loadTimer();
    if (s) saveTimer(pauseTimer(s, Date.now()));
  }, []);
  const resume = useCallback(() => {
    unlockAudio();
    const s = loadTimer();
    if (s) saveTimer(resumeTimer(s, Date.now()));
  }, []);
  const add = useCallback((minutes: number) => {
    const s = loadTimer();
    if (s) saveTimer(addTime(s, minutes * 60_000, Date.now()));
  }, []);
  const stop = useCallback(() => saveTimer(null), []);

  return { state, now, start, pause, resume, add, stop };
}

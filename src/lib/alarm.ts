import { useEffect } from 'react';

const SOUND_KEY = 'studyweb.sound';
let ctx: AudioContext | null = null;

export function soundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {}
}

/** Gọi trong thao tác của người dùng (bấm nút) để trình duyệt cho phép phát âm sau này. */
export function unlockAudio(): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {}
}

/**
 * Trình duyệt chỉ cho phát âm sau một thao tác của người dùng. Sau khi tải lại
 * trang thì chưa có thao tác nào, nên mở khoá ở lần chạm/phím đầu tiên bất kỳ.
 */
export function installAudioUnlock(target: EventTarget = window): () => void {
  const events = ['pointerdown', 'keydown', 'touchend'];
  const handler = () => unlockAudio();
  events.forEach((e) => target.addEventListener(e, handler, { passive: true } as AddEventListenerOptions));
  return () => events.forEach((e) => target.removeEventListener(e, handler));
}

/** Ba tiếng chuông ngắn + rung. */
export function playAlarm(): void {
  try {
    navigator.vibrate?.([220, 120, 220, 120, 420]);
  } catch {}
  if (!soundEnabled()) return;
  unlockAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.05;
  [0, 0.32, 0.64].forEach((offset, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.value = i === 2 ? 1046.5 : 880;
    gain.gain.setValueAtTime(0.0001, t0 + offset);
    gain.gain.exponentialRampToValueAtTime(0.28, t0 + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.28);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t0 + offset);
    osc.stop(t0 + offset + 0.3);
  });
}

/** Giữ màn hình sáng khi `active` (nếu trình duyệt hỗ trợ). */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (cancelled) void lock.release();
      } catch {}
    };
    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release().catch(() => {});
    };
  }, [active]);
}

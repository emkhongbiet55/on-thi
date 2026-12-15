/**
 * Lõi đồng hồ: dữ liệu thuần, bất biến. Đang chạy thì lưu thời điểm kết thúc
 * (`endAt`), tạm dừng thì lưu số ms còn lại — nên khoá màn hình hay tải lại
 * trang vẫn tính đúng.
 */
export interface TimerState {
  durationMs: number;
  endAt: number | null;
  pausedRemainingMs: number | null;
  label: string;
  examSlug?: string;
  alarmed?: boolean;
}

export const TIMER_KEY = 'studyweb.timer';
export const TIMER_EVENT = 'studyweb:timer';
export const WARNING_MS = 5 * 60_000;

export function startTimer(durationMs: number, label: string, now: number, examSlug?: string): TimerState {
  return { durationMs, endAt: now + durationMs, pausedRemainingMs: null, label, ...(examSlug && { examSlug }) };
}

export function isPaused(s: TimerState): boolean {
  return s.pausedRemainingMs !== null;
}

export function remainingMs(s: TimerState, now: number): number {
  const r = s.pausedRemainingMs ?? (s.endAt ?? now) - now;
  return Math.max(0, r);
}

export function pauseTimer(s: TimerState, now: number): TimerState {
  if (isPaused(s)) return s;
  return { ...s, endAt: null, pausedRemainingMs: remainingMs(s, now) };
}

export function resumeTimer(s: TimerState, now: number): TimerState {
  if (!isPaused(s)) return s;
  return { ...s, endAt: now + (s.pausedRemainingMs ?? 0), pausedRemainingMs: null };
}

export function addTime(s: TimerState, ms: number, now: number): TimerState {
  const durationMs = s.durationMs + ms;
  if (isPaused(s)) return { ...s, durationMs, pausedRemainingMs: (s.pausedRemainingMs ?? 0) + ms, alarmed: false };
  // Nếu đã hết giờ, cộng thêm tính từ bây giờ
  const base = Math.max(s.endAt ?? now, now);
  return { ...s, durationMs, endAt: base + ms, alarmed: false };
}

export function markAlarmed(s: TimerState): TimerState {
  return { ...s, alarmed: true };
}

export function isFinished(s: TimerState, now: number): boolean {
  return remainingMs(s, now) === 0;
}

export function isWarning(s: TimerState, now: number): boolean {
  const r = remainingMs(s, now);
  return r > 0 && r <= WARNING_MS;
}

export function formatClock(ms: number): string {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

function isTimerState(v: unknown): v is TimerState {
  if (!v || typeof v !== 'object') return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.durationMs === 'number' &&
    typeof o.label === 'string' &&
    (typeof o.endAt === 'number' || o.endAt === null) &&
    (typeof o.pausedRemainingMs === 'number' || o.pausedRemainingMs === null) &&
    (o.endAt !== null || o.pausedRemainingMs !== null)
  );
}

export function loadTimer(): TimerState | null {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return isTimerState(v) ? v : null;
  } catch {
    return null;
  }
}

export function saveTimer(s: TimerState | null): void {
  try {
    if (s) localStorage.setItem(TIMER_KEY, JSON.stringify(s));
    else localStorage.removeItem(TIMER_KEY);
  } catch {
    /* bộ nhớ đầy hoặc chế độ riêng tư: đồng hồ vẫn chạy trong phiên */
  }
  window.dispatchEvent(new CustomEvent(TIMER_EVENT));
}

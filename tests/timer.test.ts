import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  startTimer,
  remainingMs,
  pauseTimer,
  resumeTimer,
  addTime,
  markAlarmed,
  isFinished,
  isWarning,
  isPaused,
  formatClock,
  loadTimer,
  saveTimer,
  TIMER_KEY,
} from '../src/lib/timer';

const MIN = 60_000;

describe('đồng hồ', () => {
  it('tính thời gian còn lại theo thời điểm kết thúc', () => {
    const s = startTimer(90 * MIN, 'THPT Toán', 0);
    expect(remainingMs(s, 60_000)).toBe(5_340_000);
  });

  it('quá giờ (vd máy khoá màn hình lâu) thì còn 0 và đã hết', () => {
    const s = startTimer(90 * MIN, 'x', 0);
    expect(remainingMs(s, 200 * MIN)).toBe(0);
    expect(isFinished(s, 200 * MIN)).toBe(true);
  });

  it('tạm dừng giữ nguyên thời gian còn lại dù để rất lâu', () => {
    let s = startTimer(90 * MIN, 'x', 0);
    s = pauseTimer(s, 10 * MIN);
    expect(isPaused(s)).toBe(true);
    expect(remainingMs(s, 70 * MIN)).toBe(80 * MIN);
    s = resumeTimer(s, 70 * MIN);
    expect(isPaused(s)).toBe(false);
    expect(remainingMs(s, 70 * MIN)).toBe(80 * MIN);
    expect(remainingMs(s, 71 * MIN)).toBe(79 * MIN);
  });

  it('cộng 5 phút khi đang chạy và khi tạm dừng', () => {
    const running = addTime(startTimer(10 * MIN, 'x', 0), 5 * MIN, 0);
    expect(remainingMs(running, 0)).toBe(15 * MIN);
    expect(running.durationMs).toBe(15 * MIN);
    const paused = addTime(pauseTimer(startTimer(10 * MIN, 'x', 0), 0), 5 * MIN, 0);
    expect(remainingMs(paused, 999 * MIN)).toBe(15 * MIN);
  });

  it('không đổi state cũ (bất biến)', () => {
    const s = startTimer(10 * MIN, 'x', 0);
    pauseTimer(s, 1);
    addTime(s, MIN, 1);
    expect(s.endAt).toBe(10 * MIN);
    expect(s.pausedRemainingMs).toBeNull();
  });

  it('cảnh báo khi còn ≤ 5 phút và chưa hết', () => {
    const s = startTimer(10 * MIN, 'x', 0);
    expect(isWarning(s, 10 * MIN - 300_001)).toBe(false);
    expect(isWarning(s, 10 * MIN - 299_999)).toBe(true);
    expect(isWarning(s, 10 * MIN)).toBe(false);
  });

  it('đánh dấu đã báo hết giờ', () => {
    const s = startTimer(MIN, 'x', 0);
    expect(s.alarmed).toBeFalsy();
    expect(markAlarmed(s).alarmed).toBe(true);
  });
});

describe('formatClock', () => {
  it('định dạng giờ:phút:giây và phút:giây, làm tròn lên theo giây', () => {
    expect(formatClock(9_000_000)).toBe('2:30:00');
    expect(formatClock(2_945_001)).toBe('49:06');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(59_001)).toBe('1:00');
  });
});

describe('lưu trữ', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    vi.stubGlobal('window', { dispatchEvent: () => true });
    vi.stubGlobal('CustomEvent', class { constructor(public type: string) {} });
  });

  it('lưu rồi đọc lại đúng state (kể cả đang tạm dừng)', () => {
    const s = pauseTimer(startTimer(50 * MIN, 'Lý', 0, 'thpt-ly/a'), 5 * MIN);
    saveTimer(s);
    expect(loadTimer()).toEqual(s);
  });

  it('dữ liệu hỏng thì trả null', () => {
    localStorage.setItem(TIMER_KEY, '{bad');
    expect(loadTimer()).toBeNull();
    localStorage.setItem(TIMER_KEY, '{"foo":1}');
    expect(loadTimer()).toBeNull();
  });

  it('saveTimer(null) xoá đồng hồ', () => {
    saveTimer(startTimer(MIN, 'x', 0));
    saveTimer(null);
    expect(loadTimer()).toBeNull();
  });
});

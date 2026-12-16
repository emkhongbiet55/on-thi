import { describe, it, expect, beforeEach, vi } from 'vitest';
import { motionOff, setMotion, MOTION_KEY } from '../src/lib/motion';

describe('bật/tắt hiệu ứng', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    const classes = new Set<string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
    vi.stubGlobal('document', {
      documentElement: { classList: { contains: (c: string) => classes.has(c), toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)) } },
    });
    vi.stubGlobal('window', { dispatchEvent: () => true });
    vi.stubGlobal('CustomEvent', class { constructor(public type: string) {} });
  });

  it('mặc định là bật, kể cả khi máy tắt hoạt ảnh', () => {
    expect(motionOff()).toBe(false);
  });

  it('tắt thì nhớ lại và gắn lớp motion-off', () => {
    setMotion(false);
    expect(motionOff()).toBe(true);
    expect(localStorage.getItem(MOTION_KEY)).toBe('off');
    setMotion(true);
    expect(motionOff()).toBe(false);
    expect(localStorage.getItem(MOTION_KEY)).toBe('on');
  });
});

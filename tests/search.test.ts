import { describe, it, expect, beforeEach, vi } from 'vitest';
import { foldVi, matches } from '../src/lib/search';
import { pushRecent, getRecent } from '../src/lib/recent';

describe('foldVi', () => {
  it('bỏ dấu tiếng Việt, đ→d, viết thường', () => {
    expect(foldVi('Đề Toán')).toBe('de toan');
    expect(foldVi('Tư duy KHOA HỌC – Đợt 1')).toBe('tu duy khoa hoc – dot 1');
  });
});

describe('matches', () => {
  it('tìm được dù gõ không dấu, nhiều từ theo thứ tự bất kỳ', () => {
    expect(matches('Đề minh họa chính thức 2026', 'minh hoa 2026')).toBe(true);
    expect(matches('Đề minh họa chính thức 2026', '2026 chinh')).toBe(true);
    expect(matches('Đề minh họa chính thức 2026', 'dot 2')).toBe(false);
    expect(matches('bất kỳ', '   ')).toBe(true);
  });
});

describe('recent', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });

  it('mới nhất lên đầu, không trùng, tối đa 6', () => {
    for (const s of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) pushRecent(s);
    pushRecent('c');
    expect(getRecent()).toEqual(['c', 'g', 'f', 'e', 'd', 'b']);
  });

  it('dữ liệu hỏng thì trả mảng rỗng', () => {
    localStorage.setItem('studyweb.recent', 'oops');
    expect(getRecent()).toEqual([]);
  });
});

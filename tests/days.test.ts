import { describe, it, expect } from 'vitest';
import { daysUntil } from '../src/lib/days';
import { normalizeSettings, DEFAULT_SETTINGS } from '../src/lib/settings';

describe('daysUntil', () => {
  it('đếm theo ngày lịch: 23h hôm trước vẫn là còn 1 ngày', () => {
    expect(daysUntil('2027-06-11', new Date(2027, 5, 10, 23, 0))).toBe(1);
  });
  it('đúng ngày thi là 0', () => {
    expect(daysUntil('2027-06-11', new Date(2027, 5, 11, 8, 0))).toBe(0);
  });
  it('đã qua thì 0, không âm', () => {
    expect(daysUntil('2027-06-11', new Date(2027, 6, 1))).toBe(0);
  });
  it('xa: đếm đủ số ngày', () => {
    expect(daysUntil('2027-01-01', new Date(2026, 11, 16, 1, 0))).toBe(16);
  });
  it('ngày sai định dạng thì null', () => {
    expect(daysUntil('abc', new Date())).toBeNull();
  });
});

describe('normalizeSettings', () => {
  it('dữ liệu thiếu/hỏng thì dùng mặc định', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings({ tenKyThi: '', ngayThi: 'xx' })).toEqual(DEFAULT_SETTINGS);
  });
  it('giữ giá trị hợp lệ', () => {
    expect(normalizeSettings({ tenKyThi: 'V-ACT đợt 1', ngayThi: '2027-04-04' })).toEqual({ tenKyThi: 'V-ACT đợt 1', ngayThi: '2027-04-04' });
  });
});

export interface Settings {
  tenKyThi: string;
  ngayThi: string;
}

const KEY = 'studyweb.settings';
export const SETTINGS_EVENT = 'studyweb:settings';
/** Ngày dự kiến — người dùng tự sửa trên trang chủ. */
export const DEFAULT_SETTINGS: Settings = { tenKyThi: 'Kỳ thi THPT 2027', ngayThi: '2027-06-11' };

export function normalizeSettings(v: unknown): Settings {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<Settings>;
  const ok = typeof o.tenKyThi === 'string' && o.tenKyThi.trim() !== '' && typeof o.ngayThi === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.ngayThi);
  return ok ? { tenKyThi: o.tenKyThi!.trim(), ngayThi: o.ngayThi! } : { ...DEFAULT_SETTINGS };
}

export function getSettings(): Settings {
  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(normalizeSettings(s)));
  } catch {}
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT));
}

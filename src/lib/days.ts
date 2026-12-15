const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Số ngày lịch (giờ địa phương) từ `now` tới ngày `iso` (YYYY-MM-DD); đã qua → 0; sai định dạng → null. */
export function daysUntil(iso: string, now: Date): number | null {
  const m = ISO.exec(iso);
  if (!m) return null;
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((target.getTime() - today.getTime()) / 86_400_000));
}

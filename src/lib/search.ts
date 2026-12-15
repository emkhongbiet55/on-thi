/** Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu. */
export function foldVi(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/** Mọi từ trong `query` đều có trong `text` (bỏ dấu). */
export function matches(text: string, query: string): boolean {
  const words = foldVi(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = foldVi(text);
  return words.every((w) => hay.includes(w));
}

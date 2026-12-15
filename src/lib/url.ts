/** Nối đường dẫn nội bộ với `base` của site (GitHub Pages chạy dưới /<tên-repo>). */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${base}/${p}`;
}

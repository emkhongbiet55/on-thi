import path from 'node:path';
import { scanFormulas, type Formula } from './formulas';

let cache: Formula[] | null = null;
/** Danh sách công thức lúc build (đọc từ public/cong-thuc). */
export function getFormulas(): Formula[] {
  return (cache ??= scanFormulas(path.join(process.cwd(), 'public')));
}

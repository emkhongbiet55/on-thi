// Mục "Công thức": các file PDF tóm tắt công thức, đặt ở public/cong-thuc/<môn>/.
// Môn lấy từ thư mục (toan, ly, anh, chung); file .json cùng tên (tuỳ chọn) ghi tên đẹp, mô tả, số trang.
import fs from 'node:fs';
import path from 'node:path';
import { prettifyName, slugify } from './exams';
import { SUBJECT_IDS, type SubjectId } from './subjects';

export interface Formula {
  /** `<môn>/<tên-file-không-dấu>` */
  slug: string;
  mon: SubjectId;
  ten: string;
  moTa?: string;
  trang?: number;
  /** Đường dẫn tương đối từ `public/` */
  file: string;
}

interface Sidecar {
  ten?: string;
  moTa?: string;
  trang?: number;
}

export function scanFormulas(publicDir: string): Formula[] {
  const root = path.join(publicDir, 'cong-thuc');
  if (!fs.existsSync(root)) return [];
  const out: Formula[] = [];
  for (const d of fs.readdirSync(root, { withFileTypes: true })) {
    if (!d.isDirectory() || !(SUBJECT_IDS as string[]).includes(d.name)) continue;
    const mon = d.name as SubjectId;
    for (const f of fs.readdirSync(path.join(root, mon))) {
      if (!/\.pdf$/i.test(f)) continue;
      const base = f.replace(/\.pdf$/i, '');
      const json = path.join(root, mon, `${base}.json`);
      let meta: Sidecar = {};
      if (fs.existsSync(json)) {
        try {
          meta = JSON.parse(fs.readFileSync(json, 'utf8')) as Sidecar;
        } catch (err) {
          throw new Error(`File thông tin công thức bị lỗi JSON: public/cong-thuc/${mon}/${base}.json (${(err as Error).message})`);
        }
      }
      out.push({
        slug: `${mon}/${slugify(base)}`,
        mon,
        ten: meta.ten ?? prettifyName(base),
        ...(meta.moTa && { moTa: meta.moTa }),
        ...(meta.trang && { trang: meta.trang }),
        file: ['cong-thuc', mon, encodeURIComponent(f)].join('/'),
      });
    }
  }
  return out.sort((a, b) => a.mon.localeCompare(b.mon) || a.ten.localeCompare(b.ten, 'vi'));
}

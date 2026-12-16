import fs from 'node:fs';
import path from 'node:path';
import { KINDS, isKindId, type KindId } from './kinds';

export interface Exam {
  /** `<kind>/<tên-file-không-đuôi>` viết thường */
  slug: string;
  kind: KindId;
  ten: string;
  nam: number | null;
  phut: number;
  nguon?: string;
  moTa?: string;
  /** Đáp án nằm sẵn trong file đề */
  coDapAn?: boolean;
  /** Đường dẫn tương đối từ `public/` */
  file: string;
  dapAn?: string;
  loai: 'pdf' | 'anh';
  anh?: string[];
}

interface Sidecar {
  ten?: string;
  nam?: number;
  nguon?: string;
  moTa?: string;
  thoiGian?: number;
  coDapAn?: boolean;
}

const IMG = /\.(jpe?g|png|webp)$/i;
const ANSWER_SUFFIX = /-dap-an$/i;

export function prettifyName(base: string): string {
  const s = base
    .replace(/^\d{4}[-_ ]*/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s ? s[0].toUpperCase() + s.slice(1) : base;
}

/** Chỉ giữ a-z, 0-9, gạch ngang (bỏ dấu tiếng Việt). */
export function slugify(base: string): string {
  return base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Đường dẫn trong public/, mã hoá từng đoạn để tên file lạ vẫn mở được. */
function publicPath(...segments: string[]): string {
  return ['de-thi', ...segments.map(encodeURIComponent)].join('/');
}

function readSidecar(abs: string, rel: string): Sidecar {
  if (!fs.existsSync(abs)) return {};
  try {
    return JSON.parse(fs.readFileSync(abs, 'utf8')) as Sidecar;
  } catch (err) {
    throw new Error(`File thông tin đề bị lỗi JSON: public/${rel} (${(err as Error).message})`);
  }
}

export function scanExams(publicDir: string): Exam[] {
  const root = path.join(publicDir, 'de-thi');
  if (!fs.existsSync(root)) return [];
  const out: Exam[] = [];

  for (const kindDir of fs.readdirSync(root, { withFileTypes: true })) {
    if (!kindDir.isDirectory() || !isKindId(kindDir.name)) continue;
    const kind = kindDir.name;
    const dir = path.join(root, kind);
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const names = new Set(entries.map((e) => e.name));

    for (const ent of entries) {
      const isPdf = ent.isFile() && /\.pdf$/i.test(ent.name);
      const isImgDir = ent.isDirectory();
      if (!isPdf && !isImgDir) continue;

      const base = isPdf ? ent.name.replace(/\.pdf$/i, '') : ent.name;
      if (ANSWER_SUFFIX.test(base)) continue;

      let anh: string[] | undefined;
      if (isImgDir) {
        anh = fs
          .readdirSync(path.join(dir, ent.name))
          .filter((f) => IMG.test(f))
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
          .map((f) => publicPath(kind, ent.name, f));
        if (anh.length === 0) continue;
      }

      const meta = readSidecar(path.join(dir, `${base}.json`), `de-thi/${kind}/${base}.json`);
      const answer = [...names].find((n) => n.toLowerCase() === `${base}-dap-an.pdf`.toLowerCase());
      const yearMatch = base.match(/^(\d{4})/);

      out.push({
        slug: `${kind}/${slugify(base)}`,
        kind,
        ten: meta.ten ?? prettifyName(base),
        nam: meta.nam ?? (yearMatch ? Number(yearMatch[1]) : null),
        phut: meta.thoiGian ?? KINDS[kind].phut,
        ...(meta.nguon && { nguon: meta.nguon }),
        ...(meta.moTa && { moTa: meta.moTa }),
        ...(meta.coDapAn !== undefined && { coDapAn: meta.coDapAn }),
        file: isPdf ? publicPath(kind, ent.name) : anh![0],
        ...(answer && { dapAn: publicPath(kind, answer) }),
        loai: isPdf ? 'pdf' : 'anh',
        ...(anh && { anh }),
      });
    }
  }

  return out.sort((a, b) => {
    if (a.nam !== b.nam) {
      if (a.nam === null) return 1;
      if (b.nam === null) return -1;
      return b.nam - a.nam;
    }
    return a.slug.localeCompare(b.slug);
  });
}

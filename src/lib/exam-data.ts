import path from 'node:path';
import { scanExams, type Exam } from './exams';

let cache: Exam[] | null = null;

/** Danh sách đề lúc build (quét `public/de-thi`). */
export function getExams(): Exam[] {
  cache ??= scanExams(path.resolve(process.cwd(), 'public'));
  return cache;
}

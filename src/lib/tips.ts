import { getCollection, type CollectionEntry } from 'astro:content';
import { subjectOf } from './subjects';
import type { TipItem } from '../components/TipBrowser';

export type TipEntry = CollectionEntry<'meo'>;

/** Bài mẹo, mới nhất trước. */
export async function getTips(): Promise<TipEntry[]> {
  const all = await getCollection('meo');
  return all.sort((a, b) => (b.data.ngay?.getTime() ?? 0) - (a.data.ngay?.getTime() ?? 0) || a.data.tieuDe.localeCompare(b.data.tieuDe, 'vi'));
}

export function toItem(t: TipEntry): TipItem {
  return { id: t.id, mon: subjectOf(t.id), tieuDe: t.data.tieuDe, chuDe: t.data.chuDe, tomTat: t.data.tomTat, tags: t.data.tags };
}

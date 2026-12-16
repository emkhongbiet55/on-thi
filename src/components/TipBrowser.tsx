import type React from 'react';
import { useMemo, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { SUBJECTS, SUBJECT_IDS, type SubjectId } from '../lib/subjects';
import { matches } from '../lib/search';
import { url } from '../lib/url';

export interface TipItem {
  id: string;
  mon: SubjectId;
  tieuDe: string;
  chuDe: string;
  tomTat?: string;
  tags: string[];
}

export default function TipBrowser({ tips }: { tips: TipItem[] }) {
  const [mon, setMon] = useState<SubjectId | 'all'>('all');
  const [q, setQ] = useState('');

  const list = useMemo(
    () => tips.filter((t) => (mon === 'all' || t.mon === mon) && matches(`${t.tieuDe} ${t.chuDe} ${t.tomTat ?? ''} ${t.tags.join(' ')}`, q)),
    [tips, mon, q],
  );

  const chip = (active: boolean) =>
    `press flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[0.9rem] font-medium border ${
      active ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--fg)]'
    }`;

  return (
    <div>
      <div className="flex flex-col gap-3">
        <label className="glass flex h-13 items-center gap-3 rounded-2xl px-4">
          <Search className="size-5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <span className="sr-only">Tìm mẹo</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm: tích phân, khí lí tưởng, phrasal verb…"
            className="h-full w-full bg-transparent text-[1rem] outline-none placeholder:text-[var(--faint)]"
            enterKeyHint="search"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} className="press grid size-9 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-strong)]" aria-label="Xoá tìm kiếm">
              <X className="size-4" />
            </button>
          )}
        </label>
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" role="group" aria-label="Lọc theo môn">
          <button type="button" className={chip(mon === 'all')} aria-pressed={mon === 'all'} onClick={() => setMon('all')}>
            Tất cả
          </button>
          {SUBJECT_IDS.map((s) => (
            <button key={s} type="button" className={chip(mon === s)} aria-pressed={mon === s} onClick={() => setMon(s)}>
              <span className="size-2 rounded-full" style={{ background: SUBJECTS[s].mau }} aria-hidden="true" />
              {SUBJECTS[s].ten}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="glass mt-6 rounded-3xl px-6 py-14 text-center">
          <p className="text-lg font-semibold">Không có bài nào khớp</p>
          <button type="button" onClick={() => { setQ(''); setMon('all'); }} className="mt-2 text-ice underline underline-offset-4">
            Xoá bộ lọc
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {list.map((t, i) => (
            <li key={t.id} className="card-in" style={{ '--i': i } as React.CSSProperties}>
              <a href={url(`meo/${t.id}/`)} className="press card-link glass group relative flex h-full flex-col gap-2.5 rounded-3xl p-5 pr-12">
                <span className="flex items-center gap-2 text-[0.8rem] text-[var(--muted)]">
                  <span className="size-2 rounded-full" style={{ background: SUBJECTS[t.mon].mau }} aria-hidden="true" />
                  {SUBJECTS[t.mon].ten} · {t.chuDe}
                </span>
                <h3 className="text-[1.1rem] leading-snug font-semibold tracking-[-0.01em]">{t.tieuDe}</h3>
                {t.tomTat && <p className="line-clamp-3 text-[0.9rem] leading-relaxed text-[var(--muted)]">{t.tomTat}</p>}
                <ArrowUpRight className="absolute top-5 right-5 size-5 text-[var(--faint)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

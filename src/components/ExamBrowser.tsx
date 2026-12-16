import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Search, X, CircleCheck, Clock3, FileText } from 'lucide-react';
import type { Exam } from '../lib/exams';
import { KINDS, KIND_IDS, isKindId, type KindId } from '../lib/kinds';
import { matches } from '../lib/search';
import { url } from '../lib/url';

interface Props {
  exams: Exam[];
}

type KindFilter = KindId | 'all';

export default function ExamBrowser({ exams }: Props) {
  const [kind, setKind] = useState<KindFilter>('all');
  const [year, setYear] = useState<number | 'all'>('all');
  const [q, setQ] = useState('');

  // Đọc bộ lọc từ địa chỉ (?ky=vact) để trang chủ có thể dẫn thẳng tới
  useEffect(() => {
    const ky = new URLSearchParams(location.search).get('ky');
    if (ky && isKindId(ky)) setKind(ky);
  }, []);

  useEffect(() => {
    const u = new URL(location.href);
    if (kind === 'all') u.searchParams.delete('ky');
    else u.searchParams.set('ky', kind);
    history.replaceState(history.state, '', u);
  }, [kind]);

  const counts = useMemo(() => {
    const c = Object.fromEntries(KIND_IDS.map((k) => [k, 0])) as Record<KindId, number>;
    for (const e of exams) c[e.kind]++;
    return c;
  }, [exams]);

  const inKind = useMemo(() => exams.filter((e) => kind === 'all' || e.kind === kind), [exams, kind]);
  const years = useMemo(() => [...new Set(inKind.map((e) => e.nam).filter((n): n is number => n !== null))].sort((a, b) => b - a), [inKind]);

  useEffect(() => {
    if (year !== 'all' && !years.includes(year)) setYear('all');
  }, [years, year]);

  const list = useMemo(
    () => inKind.filter((e) => (year === 'all' || e.nam === year) && matches(`${e.ten} ${e.moTa ?? ''} ${e.nguon ?? ''} ${KINDS[e.kind].ten} ${e.nam ?? ''}`, q)),
    [inKind, year, q],
  );

  const chip = (active: boolean) =>
    `press flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[0.9rem] font-medium border ${
      active ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--fg)]'
    }`;

  return (
    <div>
      <div className="flex flex-col gap-3">
        <label className="glass flex h-13 items-center gap-3 rounded-2xl px-4 focus-within:border-[var(--line-strong)]">
          <Search className="size-5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <span className="sr-only">Tìm đề</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm đề: minh họa 2026, đợt 1, chương 1…"
            className="h-full w-full bg-transparent text-[1rem] outline-none placeholder:text-[var(--faint)]"
            enterKeyHint="search"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} className="press grid size-9 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-strong)]" aria-label="Xoá tìm kiếm">
              <X className="size-4" />
            </button>
          )}
        </label>

        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" role="group" aria-label="Lọc theo kỳ thi">
          <button type="button" className={chip(kind === 'all')} aria-pressed={kind === 'all'} onClick={() => setKind('all')}>
            Tất cả <span className="tabular opacity-60">{exams.length}</span>
          </button>
          {KIND_IDS.map((k) => (
            <button key={k} type="button" className={chip(kind === k)} aria-pressed={kind === k} onClick={() => setKind(k)}>
              <span className="size-2 rounded-full" style={{ background: KINDS[k].mau }} aria-hidden="true" />
              {KINDS[k].ten} <span className="tabular opacity-60">{counts[k]}</span>
            </button>
          ))}
        </div>

        {years.length > 1 && (
          <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:px-0" role="group" aria-label="Lọc theo năm">
            {(['all', ...years] as const).map((y) => (
              <button
                key={y}
                type="button"
                aria-pressed={year === y}
                onClick={() => setYear(y)}
                className={`press h-9 shrink-0 rounded-full px-3.5 text-[0.85rem] tabular ${year === y ? 'bg-[var(--surface-strong)] text-[var(--fg)] shadow-[inset_0_0_0_1px_var(--line-strong)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
              >
                {y === 'all' ? 'Mọi năm' : y}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-6 mb-3 text-[0.88rem] text-[var(--muted)]" aria-live="polite">
        {list.length} đề
      </p>

      {list.length === 0 ? (
        <div className="glass flex flex-col items-center gap-3 rounded-3xl px-6 py-14 text-center">
          <FileText className="size-8 text-[var(--muted)]" />
          {exams.length === 0 ? (
            <>
              <p className="text-lg font-semibold">Chưa có đề nào</p>
              <a href={url('huong-dan/')} className="text-ice underline underline-offset-4">
                Xem cách thêm đề
              </a>
            </>
          ) : kind !== 'all' && counts[kind] === 0 ? (
            <>
              <p className="text-lg font-semibold">Chưa có đề {KINDS[kind].ten}</p>
              <a href={url('huong-dan/')} className="text-ice underline underline-offset-4">
                Thêm đề đầu tiên
              </a>
            </>
          ) : (
            <>
              <p className="text-lg font-semibold">Không có đề nào khớp “{q}”</p>
              <button type="button" onClick={() => { setQ(''); setYear('all'); }} className="text-ice underline underline-offset-4">
                Xoá bộ lọc
              </button>
            </>
          )}
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((e, i) => (
            <li key={e.slug} className="card-in" style={{ '--i': i } as React.CSSProperties}>
              <a href={url(`de-thi/${e.slug}/`)} className="press card-link glass group flex h-full flex-col gap-3 rounded-3xl p-5">
                <div className="flex items-center gap-2 text-[0.8rem] text-[var(--muted)]">
                  <span className="size-2 rounded-full" style={{ background: KINDS[e.kind].mau }} aria-hidden="true" />
                  {KINDS[e.kind].ten}
                  {e.nam && <span className="tabular">· {e.nam}</span>}
                </div>
                <h3 className="text-[1.08rem] leading-snug font-semibold tracking-[-0.01em]">{e.ten}</h3>
                {e.moTa && <p className="line-clamp-2 text-[0.9rem] leading-relaxed text-[var(--muted)]">{e.moTa}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-[0.8rem]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-strong)] px-2.5 py-1">
                    <Clock3 className="size-3.5" /> {e.phut} phút
                  </span>
                  {(e.coDapAn || e.dapAn) && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-strong)] px-2.5 py-1">
                      <CircleCheck className="size-3.5 text-mint" /> Có đáp án
                    </span>
                  )}
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

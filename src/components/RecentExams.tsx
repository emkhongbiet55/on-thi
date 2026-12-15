import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getRecent } from '../lib/recent';
import { KINDS, type KindId } from '../lib/kinds';
import { url } from '../lib/url';

export interface ExamLite {
  slug: string;
  ten: string;
  kind: KindId;
  phut: number;
}

export default function RecentExams({ exams }: { exams: ExamLite[] }) {
  const [list, setList] = useState<ExamLite[] | null>(null);

  useEffect(() => {
    const bySlug = new Map(exams.map((e) => [e.slug, e]));
    setList(getRecent().map((s) => bySlug.get(s)).filter((e): e is ExamLite => !!e).slice(0, 3));
  }, [exams]);

  if (list === null) return <div className="h-32" aria-hidden="true" />;

  if (list.length === 0) {
    return (
      <div className="flex h-full flex-col items-start justify-center gap-3 py-2">
        <p className="text-[0.95rem] text-[var(--muted)]">Bạn chưa mở đề nào. Bắt đầu với một đề V-ACT mới nhất?</p>
        <a href={url('de-thi/?ky=vact')} className="press btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-4 text-[0.9rem] font-semibold">
          Mở kho đề <ArrowRight className="size-4" />
        </a>
      </div>
    );
  }

  return (
    <ul className="-mx-2 flex flex-col">
      {list.map((e) => (
        <li key={e.slug}>
          <a href={url(`de-thi/${e.slug}/`)} className="press flex items-center gap-3 rounded-2xl px-2 py-3 hover:bg-[var(--surface-strong)]">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: KINDS[e.kind].mau }} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{e.ten}</span>
              <span className="block text-[0.8rem] text-[var(--muted)]">
                {KINDS[e.kind].ten} · {e.phut} phút
              </span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-[var(--faint)]" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

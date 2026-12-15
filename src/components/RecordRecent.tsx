import { useEffect } from 'react';
import { pushRecent } from '../lib/recent';

/** Ghi lại đề vừa mở (không hiển thị gì). */
export default function RecordRecent({ slug }: { slug: string }) {
  useEffect(() => pushRecent(slug), [slug]);
  return null;
}

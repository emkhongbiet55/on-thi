import { Sparkles, Pause } from 'lucide-react';
import { setMotion, useMotionOff } from '../lib/motion';

// Nút bật/tắt hiệu ứng chuyển động, đặt cạnh nút sáng/tối
export default function MotionToggle() {
  const off = useMotionOff();
  const label = off ? 'Bật hiệu ứng chuyển động' : 'Tắt hiệu ứng chuyển động';
  return (
    <button type="button" onClick={() => setMotion(off)} aria-label={label} aria-pressed={!off} title={label} className="press btn-ghost grid size-11 place-items-center rounded-full">
      {off ? <Pause className="size-[1.1rem]" strokeWidth={2.2} /> : <Sparkles className="size-[1.1rem]" strokeWidth={2.2} />}
    </button>
  );
}

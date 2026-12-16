// Bật/tắt hiệu ứng chuyển động của web. Mặc định BẬT (kể cả khi Windows tắt
// hoạt ảnh — người dùng chọn vậy); ai bị chóng mặt thì bấm nút để tắt.
// Trạng thái nằm ở lớp `motion-off` trên <html> (script đầu trang gắn trước khi vẽ).
import { useEffect, useState } from 'react';

export const MOTION_KEY = 'studyweb.motion';
export const MOTION_EVENT = 'studyweb:motion';

export function motionOff(): boolean {
  return document.documentElement.classList.contains('motion-off');
}

export function setMotion(on: boolean): void {
  document.documentElement.classList.toggle('motion-off', !on);
  try {
    localStorage.setItem(MOTION_KEY, on ? 'on' : 'off');
  } catch {}
  window.dispatchEvent(new CustomEvent(MOTION_EVENT));
}

/** Hook cho React: true khi người dùng đã tắt hiệu ứng. */
export function useMotionOff(): boolean {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const sync = () => setOff(motionOff());
    sync();
    window.addEventListener(MOTION_EVENT, sync);
    return () => window.removeEventListener(MOTION_EVENT, sync);
  }, []);
  return off;
}

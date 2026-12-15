import { describe, it, expect, vi } from 'vitest';
import { installAudioUnlock } from '../src/lib/alarm';

describe('installAudioUnlock', () => {
  it('chạm đầu tiên ở bất kỳ đâu sẽ mở khoá âm thanh (để chuông kêu được sau khi tải lại trang)', () => {
    const created: unknown[] = [];
    class FakeCtx {
      state = 'running';
      constructor() {
        created.push(this);
      }
      resume() {
        return Promise.resolve();
      }
    }
    vi.stubGlobal('window', { AudioContext: FakeCtx });
    const target = new EventTarget();
    const off = installAudioUnlock(target);
    expect(created).toHaveLength(0);
    target.dispatchEvent(new Event('pointerdown'));
    expect(created).toHaveLength(1);
    off();
  });
});

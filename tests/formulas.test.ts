import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scanFormulas } from '../src/lib/formulas';

let root: string;
function put(rel: string, content = 'x') {
  const p = path.join(root, 'cong-thuc', rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}
beforeEach(() => (root = fs.mkdtempSync(path.join(os.tmpdir(), 'studyweb-ct-'))));
afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

describe('scanFormulas', () => {
  it('đọc môn từ thư mục, tên đẹp từ file và thông tin từ file .json', () => {
    put('ly/cong-thuc-vat-li-12.pdf');
    put('ly/cong-thuc-vat-li-12.json', JSON.stringify({ ten: 'Công thức Vật lý 12', moTa: 'Gọn 5 trang', trang: 5 }));
    put('toan/bang-dao-ham.pdf');
    const list = scanFormulas(root);
    expect(list).toHaveLength(2);
    expect(list.find((f) => f.mon === 'ly')).toMatchObject({
      slug: 'ly/cong-thuc-vat-li-12',
      ten: 'Công thức Vật lý 12',
      moTa: 'Gọn 5 trang',
      trang: 5,
      file: 'cong-thuc/ly/cong-thuc-vat-li-12.pdf',
    });
    expect(list.find((f) => f.mon === 'toan')?.ten).toBe('Bang dao ham');
  });

  it('bỏ qua thư mục môn lạ và file không phải PDF; không có thư mục thì trả về rỗng', () => {
    expect(scanFormulas(root)).toEqual([]);
    put('hoa/abc.pdf');
    put('ly/ghi-chu.txt');
    expect(scanFormulas(root)).toEqual([]);
  });

  it('tên file có dấu và khoảng trắng vẫn ra đường dẫn mở được', () => {
    put('ly/LT VÀ CT THU GỌN.pdf');
    const [f] = scanFormulas(root);
    expect(f.slug).toBe('ly/lt-va-ct-thu-gon');
    expect(f.file).toBe(`cong-thuc/ly/${encodeURIComponent('LT VÀ CT THU GỌN.pdf')}`);
  });
});

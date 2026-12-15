import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scanExams, prettifyName } from '../src/lib/exams';

let root: string;

function put(rel: string, content = 'x') {
  const p = path.join(root, 'de-thi', rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'studyweb-'));
});
afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe('scanExams', () => {
  it('đọc kỳ thi, năm, thời lượng và tên từ đường dẫn', () => {
    put('thpt-toan/2025-chinh-thuc-ma-101.pdf');
    const [e] = scanExams(root);
    expect(e).toMatchObject({
      kind: 'thpt-toan',
      nam: 2025,
      phut: 90,
      ten: 'Chinh thuc ma 101',
      slug: 'thpt-toan/2025-chinh-thuc-ma-101',
      loai: 'pdf',
      file: 'de-thi/thpt-toan/2025-chinh-thuc-ma-101.pdf',
    });
  });

  it('gắn file -dap-an vào đề, không tạo đề riêng', () => {
    put('thpt-toan/2025-chinh-thuc-ma-101.pdf');
    put('thpt-toan/2025-chinh-thuc-ma-101-dap-an.pdf');
    const list = scanExams(root);
    expect(list).toHaveLength(1);
    expect(list[0].dapAn).toBe('de-thi/thpt-toan/2025-chinh-thuc-ma-101-dap-an.pdf');
  });

  it('file .json cùng tên ghi đè tên và thời lượng', () => {
    put('thpt-toan/2025-chinh-thuc-ma-101.pdf');
    put('thpt-toan/2025-chinh-thuc-ma-101.json', JSON.stringify({ ten: 'Đề chính thức mã 101', thoiGian: 100, moTa: 'Có lời giải', coDapAn: true }));
    const [e] = scanExams(root);
    expect(e.ten).toBe('Đề chính thức mã 101');
    expect(e.phut).toBe(100);
    expect(e.moTa).toBe('Có lời giải');
    expect(e.coDapAn).toBe(true);
  });

  it('tên lạ: không năm, dấu cách, chữ hoa', () => {
    put('vact/De Minh Hoa.PDF');
    const [e] = scanExams(root);
    expect(e).toMatchObject({ kind: 'vact', nam: null, phut: 150, slug: 'vact/de-minh-hoa', loai: 'pdf' });
  });

  it('thư mục ảnh thành một đề, ảnh sắp theo số', () => {
    put('thpt-anh/2024-de-thu/2.jpg');
    put('thpt-anh/2024-de-thu/1.jpg');
    put('thpt-anh/2024-de-thu/10.jpg');
    const [e] = scanExams(root);
    expect(e.loai).toBe('anh');
    expect(e.phut).toBe(50);
    expect(e.anh).toEqual([
      'de-thi/thpt-anh/2024-de-thu/1.jpg',
      'de-thi/thpt-anh/2024-de-thu/2.jpg',
      'de-thi/thpt-anh/2024-de-thu/10.jpg',
    ]);
  });

  it('bỏ qua thư mục kỳ thi không biết', () => {
    put('hoa/x.pdf');
    expect(scanExams(root)).toEqual([]);
  });

  it('json hỏng thì báo đúng đường dẫn file', () => {
    put('thpt-toan/2025-chinh-thuc-ma-101.pdf');
    put('thpt-toan/2025-chinh-thuc-ma-101.json', '{bad');
    expect(() => scanExams(root)).toThrow(/thpt-toan\/2025-chinh-thuc-ma-101\.json/);
  });

  it('không có thư mục de-thi thì trả mảng rỗng', () => {
    expect(scanExams(root)).toEqual([]);
  });

  it('sắp năm giảm dần rồi theo tên', () => {
    put('thpt-ly/2023-b.pdf');
    put('thpt-ly/2025-b.pdf');
    put('thpt-ly/2025-a.pdf');
    put('thpt-ly/khong-nam.pdf');
    expect(scanExams(root).map((e) => e.slug)).toEqual([
      'thpt-ly/2025-a',
      'thpt-ly/2025-b',
      'thpt-ly/2023-b',
      'thpt-ly/khong-nam',
    ]);
  });
});

describe('tên file có ký tự đặc biệt', () => {
  it('slug chỉ gồm a-z 0-9 và gạch ngang, đường dẫn file được mã hoá URL', () => {
    put('vact/Đề 1 #2 (bản).pdf');
    put('vact/Đề 1 #2 (bản)-dap-an.pdf');
    const [e] = scanExams(root);
    expect(e.slug).toBe('vact/de-1-2-ban');
    expect(e.file).toBe(`de-thi/vact/${encodeURIComponent('Đề 1 #2 (bản).pdf')}`);
    expect(e.dapAn).toBe(`de-thi/vact/${encodeURIComponent('Đề 1 #2 (bản)-dap-an.pdf')}`);
  });

  it('ảnh trong thư mục có dấu cách cũng được mã hoá', () => {
    put('thpt-anh/de thu/1.jpg');
    const [e] = scanExams(root);
    expect(e.anh).toEqual([`de-thi/thpt-anh/${encodeURIComponent('de thu')}/1.jpg`]);
  });
});

describe('prettifyName', () => {
  it('bỏ năm đầu, đổi gạch thành khoảng trắng, viết hoa chữ đầu', () => {
    expect(prettifyName('2025-chinh-thuc_ma-101')).toBe('Chinh thuc ma 101');
    expect(prettifyName('de-on')).toBe('De on');
  });
});

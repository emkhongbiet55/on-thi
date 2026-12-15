// Sao chép cmaps / font chuẩn / wasm của pdf.js vào public/pdfjs để đọc mọi loại PDF.
import fs from 'node:fs';
const from = 'node_modules/pdfjs-dist';
for (const dir of ['cmaps', 'standard_fonts', 'wasm']) {
  fs.cpSync(`${from}/${dir}`, `public/pdfjs/${dir}`, { recursive: true });
}
console.log('pdfjs assets copied');

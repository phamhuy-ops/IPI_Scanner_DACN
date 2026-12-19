// Chép Ollama đã cài trên máy đóng gói vào build/ollama (chỉ giữ thư viện cho card NVIDIA) để đưa vào bộ cài.
// Dùng OLLAMA_DIR nếu Ollama cài ở chỗ khác.
const fs = require('fs');
const path = require('path');

const source = process.env.OLLAMA_DIR || path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Ollama');
const target = path.join(__dirname, '..', '..', 'build', 'ollama');
// cuda_v12 chạy được trên nhiều đời card và trình điều khiển hơn cuda_v13. Bỏ AMD (rocm) và vulkan để bộ cài nhỏ.
const SKIP = new Set(['cuda_v13', 'rocm_v7_1', 'vulkan']);

if (!fs.existsSync(path.join(source, 'ollama.exe')) || !fs.existsSync(path.join(source, 'lib', 'ollama', 'cuda_v12'))) {
  console.error(`Không thấy Ollama (kèm lib/ollama/cuda_v12) trong ${source}. Cài Ollama hoặc đặt OLLAMA_DIR.`);
  process.exit(1);
}

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });
fs.copyFileSync(path.join(source, 'ollama.exe'), path.join(target, 'ollama.exe'));
fs.cpSync(path.join(source, 'lib'), path.join(target, 'lib'), { recursive: true, filter: file => !SKIP.has(path.basename(file)) });

// Giấy phép MIT của Ollama yêu cầu đi kèm bản phân phối.
fs.writeFileSync(path.join(target, 'LICENSE.txt'), `MIT License

Copyright (c) Ollama

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`);
console.log('Đã chép Ollama vào', target);

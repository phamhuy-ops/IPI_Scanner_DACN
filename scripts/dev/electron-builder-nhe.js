// Bản nhẹ: giống bộ cài đầy đủ nhưng bỏ thư viện CUDA của Ollama, nên mô hình chạy bằng CPU.
// Đóng gói: npx electron-builder --win nsis --publish never --config scripts/dev/electron-builder-nhe.js
const { build } = require('../../package.json');

module.exports = {
  ...build,
  directories: { output: 'dist/nhe' },
  win: { ...build.win, artifactName: 'Kora.i-Setup-lite.${ext}' },
  extraResources: [{ from: 'build/ollama', to: 'ollama', filter: ['**/*', '!lib/ollama/cuda_v12{,/**}'] }],
};

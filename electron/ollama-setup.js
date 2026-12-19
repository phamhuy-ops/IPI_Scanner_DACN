// Ollama đóng kèm bộ cài và việc tải model cho lần dùng đầu.
const path = require('path');
const fs = require('fs');

// Chỉ tải đúng một model; giao diện không được truyền tên model khác.
const MODEL = 'qwen3:4b-instruct-2507-q4_K_M';
const PULL_URL = 'http://127.0.0.1:11434/api/pull';

/** Đường dẫn ollama.exe đóng kèm (chỉ có trong bản đã đóng gói), hoặc null. */
function bundledOllama(resourcesPath = process.resourcesPath) {
  const exe = resourcesPath && path.join(resourcesPath, 'ollama', 'ollama.exe');
  return exe && fs.existsSync(exe) ? exe : null;
}

/** Cộng tiến độ của các lớp model mà Ollama báo về thành một con số. */
function progressTracker() {
  const layers = new Map();
  return line => {
    const row = JSON.parse(line);
    if (row.error) throw new Error(row.error);
    if (row.digest && row.total) layers.set(row.digest, [row.completed || 0, row.total]);
    const sum = at => [...layers.values()].reduce((all, pair) => all + pair[at], 0);
    return { completed: sum(0), total: sum(1), done: row.status === 'success' };
  };
}

/** Tải model qua Ollama trên máy. Tải dở thì lần sau Ollama tự tải tiếp. */
async function pullModel({ signal, onProgress, fetchImpl = fetch }) {
  const response = await fetchImpl(PULL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, stream: true }), signal });
  if (!response.ok) throw new Error(`Ollama returned HTTP ${response.status}.`);
  const read = progressTracker(), decoder = new TextDecoder();
  let rest = '', done = false;
  for await (const chunk of response.body) {
    const lines = (rest + decoder.decode(chunk, { stream: true })).split('\n');
    rest = lines.pop();
    for (const line of lines.filter(item => item.trim())) {
      const state = read(line);
      done = done || state.done;
      onProgress(state);
    }
  }
  if (!done) throw new Error('The download ended early.');
}

module.exports = { MODEL, bundledOllama, progressTracker, pullModel };

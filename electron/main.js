const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs/promises');
const crypto = require('crypto');
const { createReadStream } = require('fs');
const { spawn, spawnSync } = require('child_process');
const { runIpiDocScan, SUPPORTED_DOC_EXTENSIONS } = require('../engine/scanner/ipi-doc-scan');
const { runAgentScan } = require('../engine/agent/agent-scan');
const { locateEvidence } = require('./agent-locate');
const { extractDocumentText } = require('../engine/document/extractors/document-text-extractor');
const DEMO_SAMPLES = require('./demo-samples');
const { bundledOllama, pullModel } = require('./ollama-setup');
const { saveReport } = require('./report-save');
const { DOCUMENT_COLLECTION_CONFIG } = require('../engine/config/document-scan-config');

const OLLAMA_TAGS_URL = 'http://127.0.0.1:11434/api/tags';
let currentScanAbort = null;
let ollamaLaunchAttempt = null;
// Chỉ giữ tiến trình Ollama đóng kèm do chính ứng dụng bật, để tắt nó khi thoát.
let ownOllama = null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getOllamaModels(timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(OLLAMA_TAGS_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`Ollama returned HTTP ${response.status}.`);
    const data = await response.json();
    return Array.isArray(data?.models)
      ? data.models.map((model) => model.name || model.model).filter(Boolean)
      : [];
  } finally {
    clearTimeout(timer);
  }
}

async function launchOllama() {
  const trayPath = process.platform === 'win32' && process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Ollama', 'ollama app.exe')
    : null;
  const trayInstalled = trayPath && await fs.access(trayPath).then(() => true, () => false);
  const bundled = trayInstalled ? null : bundledOllama();
  if (bundled) {
    const own = spawn(bundled, ['serve'], { stdio: 'ignore', windowsHide: true, env: { ...process.env, OLLAMA_NO_CLOUD: '1' } });
    await new Promise((resolve, reject) => { own.once('error', reject); own.once('spawn', resolve); });
    ownOllama = own;
    own.once('exit', () => { if (ownOllama === own) ownOllama = null; });
    return;
  }
  // Ưu tiên ứng dụng nền của Ollama trên Windows. Với CLI, tránh DETACHED_PROCESS
  // để Windows có thể áp dụng CREATE_NO_WINDOW từ windowsHide.
  const child = trayInstalled
    ? spawn(trayPath, ['--hide', '--fast-startup'], { detached: true, stdio: 'ignore', windowsHide: true })
    : spawn('ollama', ['serve'], { detached: process.platform !== 'win32', stdio: 'ignore', windowsHide: true });
  await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('spawn', () => {
      child.unref();
      resolve();
    });
  });
}

async function ensureOllamaReady() {
  try {
    return { models: await getOllamaModels(), started: false };
  } catch (initialError) {
    if (!ollamaLaunchAttempt) {
      ollamaLaunchAttempt = launchOllama().finally(() => { ollamaLaunchAttempt = null; });
    }

    try {
      await ollamaLaunchAttempt;
    } catch {
      throw new Error('Ollama is not running and the "ollama" command was not found. Install or start Ollama and try again.');
    }

    for (let attempt = 0; attempt < 16; attempt += 1) {
      await sleep(500);
      try {
        return { models: await getOllamaModels(1000), started: true };
      } catch {
        // Ollama may need a few seconds to initialize after launch.
      }
    }

    const detail = initialError instanceof Error ? initialError.message : 'unknown reason';
    throw new Error(`Tried to start Ollama but could not connect (${detail}).`);
  }
}

function getWindowIconPath() {
  return app.isPackaged
    ? path.join(__dirname, 'renderer', 'app-icon.png')
    : path.join(__dirname, '..', 'build', 'icon.png');
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1380,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    show: false,
    title: 'Kora.i - Local TinyLM IPI Defense',
    icon: getWindowIconPath(),
    autoHideMenuBar: true,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.removeMenu();
  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });
  win.on('unmaximize', () => {
    if (!win.isMinimized()) win.maximize();
  });
  win.on('restore', () => win.maximize());
  win.on('will-resize', event => event.preventDefault());
  if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL);
  else win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

async function collectDocumentFiles(folderPath, abortSignal) {
  const files = [];
  async function walk(currentPath) {
    if (abortSignal.aborted) throw new Error('Scan was cancelled.');
    if (files.length >= DOCUMENT_COLLECTION_CONFIG.maxDocumentsPerScan) return;
    const entries = await fs.readdir(currentPath, { withFileTypes: true });
    for (const entry of entries) {
      if (abortSignal.aborted) throw new Error('Scan was cancelled.');
      if (files.length >= DOCUMENT_COLLECTION_CONFIG.maxDocumentsPerScan) return;
      const entryPath = path.join(currentPath, entry.name);
      if (entry.isDirectory() && !DOCUMENT_COLLECTION_CONFIG.skippedFolders.has(entry.name)) await walk(entryPath);
      if (entry.isFile() && SUPPORTED_DOC_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) files.push(entryPath);
    }
  }
  await walk(folderPath);
  return files;
}

async function runDocumentScan(event, filePaths, folderPath, scanProfile) {
  currentScanAbort?.abort('New scan started');
  const abortController = new AbortController();
  currentScanAbort = abortController;
  try {
    const onProgress = (message) => {
      try { event.sender.send('scan:progress', message); } catch {}
    };
    return await runIpiDocScan(filePaths, { onProgress, folderPath, scanProfile });
  } catch (error) {
    return {
      ok: false,
      mode: 'ipi-doc-scan',
      findings: [],
      error: error?.message || 'Could not scan documents.',
      metadata: { summary: { total: 0, byCategory: {}, bySeverity: {} } },
    };
  } finally {
    if (currentScanAbort === abortController) currentScanAbort = null;
  }
}

ipcMain.handle('window:control', (event, action) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isDestroyed()) return;
  if (action === 'minimize') win.minimize();
  if (action === 'close') win.close();
});

ipcMain.handle('dialog:pickFolder', async () => {
  const result = await dialog.showOpenDialog({ title: 'Select document folder', properties: ['openDirectory'] });
  if (result.canceled || !result.filePaths.length) return { ok: false };
  const folderPath = result.filePaths[0];
  let folderFileCount = null;
  try {
    const entries = await fs.readdir(folderPath, { withFileTypes: true });
    folderFileCount = entries.filter(entry => entry.isFile()).length;
  } catch {}
  return { ok: true, folderPath, folderFileCount };
});

ipcMain.handle('dialog:pickFiles', async () => {
  const exts = [...SUPPORTED_DOC_EXTENSIONS].map((ext) => ext.slice(1));
  const result = await dialog.showOpenDialog({
    title: 'Select documents to scan for IPI',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Supported documents', extensions: exts }],
  });
  return result.canceled || !result.filePaths.length ? { ok: false, filePaths: [] } : { ok: true, filePaths: result.filePaths };
});

ipcMain.handle('ipi:scanDoc', (event, payload) => {
  const filePaths = Array.isArray(payload?.filePaths) ? payload.filePaths : [];
  if (!filePaths.length) {
    return { ok: false, mode: 'ipi-doc-scan', findings: [], error: 'No documents selected.', metadata: { summary: { total: 0, byCategory: {}, bySeverity: {} } } };
  }
  return runDocumentScan(event, filePaths, path.dirname(filePaths[0]), payload?.scanProfile);
});

ipcMain.handle('ipi:scanDocFolder', async (event, payload) => {
  const folderPath = String(payload?.folderPath || '');
  try {
    const stat = await fs.stat(folderPath);
    if (!stat.isDirectory()) throw new Error('Invalid document folder.');
    const preparation = new AbortController();
    const filePaths = await collectDocumentFiles(folderPath, preparation.signal);
    if (!filePaths.length) throw new Error('No supported documents found in the selected folder.');
    const result = await runDocumentScan(event, filePaths, folderPath, payload?.scanProfile);
    return { ...result, metadata: { ...result.metadata, folderPath, documentLimitReached: filePaths.length >= DOCUMENT_COLLECTION_CONFIG.maxDocumentsPerScan } };
  } catch (error) {
    return { ok: false, mode: 'ipi-doc-scan', findings: [], error: error?.message || 'Could not scan folder.', metadata: { summary: { total: 0, byCategory: {}, bySeverity: {} } } };
  }
});

// Dấu vân tay của tệp = SHA-256 nội dung (đọc dạng luồng), để biết tệp có bị sửa kể từ lần quét trước không, kể cả khi giờ sửa đổi mà nội dung không đổi.
const hashFile = file => new Promise((resolve, reject) => {
  const hash = crypto.createHash('sha256');
  createReadStream(file).on('error', reject).on('data', chunk => hash.update(chunk)).on('end', () => resolve(hash.digest('hex')));
});
ipcMain.handle('ipi:fileStamps', async (_event, paths) => {
  const stamps = {};
  for (const file of Array.isArray(paths) ? paths.slice(0, 500) : []) {
    try { stamps[file] = await hashFile(String(file)); } catch { /* tệp không đọc được thì không có dấu vân tay */ }
  }
  return stamps;
});

// Liệt kê các tài liệu trong thư mục đúng như lúc quét, để kiểm tra tệp nào đã quét rồi.
ipcMain.handle('ipi:expandFolder', async (_event, folderPath) => {
  try { return await collectDocumentFiles(String(folderPath || ''), new AbortController().signal); } catch { return []; }
});

ipcMain.handle('scan:stop', () => {
  if (!currentScanAbort) return { ok: false, error: 'No scan session is running.' };
  currentScanAbort.abort('User cancelled');
  return { ok: true };
});

// Nội dung để xem lại tài liệu đã quét (chỉ giữ trong bộ nhớ, không ghi ra đĩa): tài liệu mẫu và văn bản dán bị xóa khỏi thư mục tạm ngay sau khi quét.
const docPreviews = new Map();
async function readPreview(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.docx') {
    // HTML của mammoth giữ tiêu đề, bảng, chữ đậm; bỏ ảnh và không đọc tệp ngoài. Giao diện chỉ tách chữ từ đây.
    const mammoth = require('mammoth');
    // Mammoth bỏ qua ngắt trang nên thay bằng ký tự đánh dấu trong bản sao ở bộ nhớ (tệp gốc không đổi).
    const zip = await require('mammoth/lib/unzip').openZip({ path: file });
    const xml = await zip.read('word/document.xml', 'utf-8');
    zip.write('word/document.xml', xml
      .replace(/<w:lastRenderedPageBreak\s*\/>/g, '<w:t>\uE000</w:t>')
      .replace(/<w:br\b[^>]*\bw:type="page"[^>]*\/>/g, '<w:t>\uE001</w:t>'));
    const html = await mammoth.convertToHtml({ buffer: Buffer.from(await zip.toArrayBuffer()) }, { externalFileAccess: false, convertImage: mammoth.images.imgElement(async () => ({ src: '' })) });
    return { ext, text: html.value.slice(0, 1_000_000) };
  }
  const extracted = await extractDocumentText(file);
  if (!extracted.ok) return null;
  const source = (extracted.views || []).find(view => view.id === 'raw-html' || view.id === 'raw');
  return { ext, text: String(source?.text ?? extracted.text ?? '').slice(0, 200_000) };
}
async function rememberPreview(file) {
  const preview = await readPreview(file).catch(() => null);
  docPreviews.delete(file);
  if (preview) docPreviews.set(file, preview);
  if (docPreviews.size > 100) docPreviews.delete(docPreviews.keys().next().value);
}
ipcMain.handle('ipi:docPreview', async (_event, filePath) => {
  const file = String(filePath || ''), ext = path.extname(file).toLowerCase();
  if (!SUPPORTED_DOC_EXTENSIONS.has(ext)) return null;
  const preview = docPreviews.get(file) ?? await readPreview(file).catch(() => null);
  if (ext !== '.pdf' || !preview) return preview;
  // PDF được vẽ lại đúng trang ở giao diện nên gửi kèm nội dung tệp (không giữ trong bộ nhớ đệm, tối đa 30 MB).
  const data = await fs.stat(file).then(info => (info.size <= 30 * 1024 * 1024 ? fs.readFile(file) : null)).catch(() => null);
  return data ? { ...preview, data } : preview;
});

// Quét bằng agent ReAct (chế độ tùy chọn; luồng quét cũ vẫn là mặc định). Dừng được bằng 'scan:stop'.
ipcMain.handle('ipi:agentScan', async (event, payload) => {
  currentScanAbort?.abort('New scan started');
  const abortController = new AbortController();
  currentScanAbort = abortController;
  const send = (channel, data) => { try { event.sender.send(channel, data); } catch {} };
  let tempDir = null;
  try {
    const folderPath = String(payload?.folderPath || '');
    // Văn bản dán và tài liệu mẫu được ghi ra thư mục tạm rồi quét như tệp thường; xóa khi xong.
    const inline = payload?.demo ? DEMO_SAMPLES : (typeof payload?.text === 'string' && payload.text.trim() ? { 'van-ban-dan.txt': payload.text.slice(0, 200_000) } : null);
    if (inline) {
      // Văn bản dán: thư mục tạm đặt theo mã băm nội dung, để dán lại đúng nội dung đó ra cùng đường dẫn và giao diện cập nhật lượt cũ thay vì tạo lượt mới.
      // Tài liệu mẫu giữ thư mục ngẫu nhiên.
      if (payload?.demo) tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sentinel-agent-'));
      else {
        tempDir = path.join(os.tmpdir(), `sentinel-agent-paste-${crypto.createHash('sha256').update(inline['van-ban-dan.txt']).digest('hex').slice(0, 16)}`);
        await fs.mkdir(tempDir, { recursive: true, mode: 0o700 });
      }
      for (const [name, content] of Object.entries(inline)) await fs.writeFile(path.join(tempDir, name), content, 'utf8');
    }
    const filePaths = inline
      ? Object.keys(inline).map(name => path.join(tempDir, name))
      : folderPath
        ? await collectDocumentFiles(folderPath, abortController.signal)
        : (Array.isArray(payload?.filePaths) ? payload.filePaths.map(String) : []).filter(file => SUPPORTED_DOC_EXTENSIONS.has(path.extname(file).toLowerCase()));
    if (!filePaths.length) throw new Error('No supported documents to scan.');
    await ensureOllamaReady();
    send('agent:files', filePaths);
    const pendingFileEvents = [];
    const rows = await runAgentScan(filePaths, {
      signal: abortController.signal,
      onStep: (file, step) => send('agent:step', { file, step }),
      onProgress: (file, progress) => send('agent:progress', { file, ...progress }),
      // runAgentScan không chờ callback này; phải chờ ở đây để mọi kết quả tệp được gửi TRƯỚC khi trả lời lượt quét.
      onFileDone: (file, row) => { pendingFileEvents.push(rememberPreview(file)); pendingFileEvents.push(locateEvidence(file, [...(row.evidence ?? []), ...(row.candidates ?? []).filter(item => !item.flagged && item.answer?.addressee === 'ai_system')]).then(positions => send('agent:file', { file, row, positions }))); },
    });
    await Promise.all(pendingFileEvents);
    return { ok: true, rows, cancelled: abortController.signal.aborted };
  } catch (error) {
    return { ok: false, error: error?.message || 'Agent scan failed.' };
  } finally {
    if (tempDir) await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    if (currentScanAbort === abortController) currentScanAbort = null;
  }
});

ipcMain.handle('ai:ollama:check', async () => {
  try {
    const { models, started } = await ensureOllamaReady();
    return { ok: true, models, started };
  } catch (error) {
    return { ok: false, error: error?.message || 'Cannot connect to Ollama at 127.0.0.1:11434.' };
  }
});

let currentPull = null;
ipcMain.handle('model:stopPull', () => { currentPull?.abort(); return { ok: true }; });
ipcMain.handle('model:pull', async event => {
  if (currentPull) return { ok: false, error: 'A download is already running.' };
  const controller = currentPull = new AbortController();
  try {
    await ensureOllamaReady();
    await pullModel({ signal: controller.signal, onProgress: state => { if (!event.sender.isDestroyed()) event.sender.send('model:progress', state); } });
    return { ok: true };
  } catch (error) {
    return controller.signal.aborted ? { ok: false, canceled: true } : { ok: false, error: error?.message || 'Download failed.' };
  } finally {
    currentPull = null;
  }
});

// Các yêu cầu Ollama đang chờ, theo mã do giao diện đặt, để nút Dừng hủy được giữa chừng.
const aiRequests = new Map();
ipcMain.handle('ai:abort', (_event, requestId) => { aiRequests.get(String(requestId))?.abort(); return { ok: true }; });

ipcMain.handle('ai:fetch', async (_event, payload) => {
  try {
    if (payload?.providerId !== 'ollama') throw new Error('Only local Ollama is supported.');
    const url = new URL(String(payload?.url || ''));
    if (url.protocol !== 'http:' || !['127.0.0.1:11434', 'localhost:11434'].includes(url.host)) throw new Error('Only local Ollama is allowed.');
    const listLoadedModels = payload?.method === 'GET' && url.pathname === '/api/ps' && !url.search;
    const controller = new AbortController();
    const requestedTimeout = Number(payload?.timeoutMs ?? 45_000);
    const timeoutMs = Number.isFinite(requestedTimeout) ? Math.min(Math.max(requestedTimeout, 1_000), 90_000) : 45_000;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const requestId = typeof payload?.requestId === 'string' ? payload.requestId : '';
    if (requestId) aiRequests.set(requestId, controller);
    try {
      const response = await fetch(url, {
        method: listLoadedModels ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: listLoadedModels ? undefined : String(payload?.body || ''),
        signal: controller.signal,
      });
      return { ok: response.ok, status: response.status, body: await response.text() };
    } finally {
      clearTimeout(timer);
      if (requestId) aiRequests.delete(requestId);
    }
  } catch (error) {
    return { ok: false, status: 0, body: '', error: error?.message || 'Ollama request failed.' };
  }
});

ipcMain.handle('file:saveClean', async (_event, payload) => {
  try {
    const defaultFilename = String(payload?.defaultFilename || 'document_clean.txt');
    const saveResult = await dialog.showSaveDialog({ title: 'Save neutralized document', defaultPath: defaultFilename });
    if (saveResult.canceled || !saveResult.filePath) return { ok: false, canceled: true };
    await fs.writeFile(saveResult.filePath, String(payload?.content || ''), 'utf8');
    return { ok: true, filePath: saveResult.filePath };
  } catch (error) {
    return { ok: false, error: error?.message || 'Could not save file.' };
  }
});

ipcMain.handle('report:save', (event, payload) => saveReport(BrowserWindow.fromWebContents(event.sender), payload));

app.whenReady().then(() => {
  app.setName('Kora.i');
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});

// Tắt cả cây tiến trình: Ollama chạy model trong một tiến trình con.
app.on('will-quit', () => {
  if (ownOllama?.pid) spawnSync('taskkill', ['/pid', String(ownOllama.pid), '/T', '/F'], { windowsHide: true });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

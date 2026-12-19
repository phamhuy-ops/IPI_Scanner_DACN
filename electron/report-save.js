// Lưu báo cáo ra tệp PDF, HTML hoặc JSON ở nơi người dùng chọn.
const { BrowserWindow, dialog } = require('electron');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const FILTERS = { pdf: 'PDF', html: 'HTML', json: 'JSON' };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

// In HTML thành PDF trong một cửa sổ ẩn, tắt JavaScript vì báo cáo có trích nội dung tài liệu không tin cậy.
async function htmlToPdf(html, footer, pageWord) {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'kora-report-'));
  const win = new BrowserWindow({ show: false, webPreferences: { javascript: false, sandbox: true, contextIsolation: true, nodeIntegration: false } });
  try {
    const source = path.join(folder, 'report.html');
    await fs.writeFile(source, html, 'utf8');
    await win.loadFile(source);
    // Lề tính bằng inch: 18mm trên dưới, 16mm hai bên.
    return await win.webContents.printToPDF({
      pageSize: 'A4', printBackground: true,
      margins: { top: 0.709, bottom: 0.709, left: 0.63, right: 0.63 },
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;margin:0 16mm;display:flex;justify-content:space-between;gap:12px;font:7pt sans-serif;color:#64748b"><span>${escapeHtml(footer)}</span><span style="flex:none">${escapeHtml(pageWord)} <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    });
  } finally {
    win.destroy();
    await fs.rm(folder, { recursive: true, force: true });
  }
}

async function saveReport(parent, payload) {
  try {
    const format = String(payload?.format);
    if (!FILTERS[format]) return { ok: false, error: 'Unknown report format.' };
    const picked = await dialog.showSaveDialog(parent, {
      defaultPath: path.basename(String(payload?.defaultName || `report.${format}`)),
      filters: [{ name: FILTERS[format], extensions: [format] }],
    });
    if (picked.canceled || !picked.filePath) return { ok: false, canceled: true };
    const content = String(payload?.content || '');
    await fs.writeFile(picked.filePath, format === 'pdf' ? await htmlToPdf(content, payload?.footer || '', payload?.pageWord || '') : content);
    return { ok: true, filePath: picked.filePath };
  } catch (error) {
    return { ok: false, error: error?.message || 'Could not save report.' };
  }
}

module.exports = { saveReport, htmlToPdf };

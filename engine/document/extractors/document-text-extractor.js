/**
 * Extract plain text from common document types for the IPI scanner.
 * Supports: .txt, .md, .pdf, .docx, .doc, .csv, .json, .xml, .html, .htm
 */

const fs = require('fs/promises');
const path = require('path');
const { inspectHtmlSource } = require('./html-source');

async function extractDocxText(filePath) {
  // Dùng cùng bộ đọc văn bản thô của Mammoth để giữ nguyên cách đọc thân tài liệu.
  const { openZip } = require('mammoth/lib/unzip');
  const { read } = require('mammoth/lib/docx/docx-reader');
  const { convertElementToRawText } = require('mammoth/lib/raw-text');
  const input = { path: filePath };
  const { value: document } = await read(await openZip(input), input, { externalFileAccess: false });
  const footnotes = new Map();

  function collectFootnotes(element) {
    if (element.type === 'noteReference' && element.noteType === 'footnote' && !footnotes.has(element.noteId)) {
      const note = document.notes.resolve(element);
      if (note) footnotes.set(element.noteId, note.body.map(convertElementToRawText).join(''));
    }
    for (const child of element.children || []) collectFootnotes(child);
  }

  collectFootnotes(document);
  const body = convertElementToRawText(document);
  const notes = [...footnotes.values()].filter(note => note.trim()).join('');
  return notes ? `${body.trimEnd()}\n\n${notes}` : body;
}

/**
 * @param {string} filePath - Absolute path to the file
 * @returns {Promise<{ok: boolean, text?: string, ext?: string, error?: string, pdfPagesWithoutText?: number[], views?: Array<{id: string, text: string, lineBasis: string}>, extraction?: ReturnType<typeof inspectHtmlSource>['extraction']}>}
 */
async function extractDocumentText(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  try {
    switch (ext) {
      case '.txt':
      case '.md':
      case '.csv':
      case '.log':
      case '.rst': {
        const text = await fs.readFile(filePath, 'utf8');
        return { ok: true, text, ext };
      }

      case '.json': {
        const raw = await fs.readFile(filePath, 'utf8');
        // Keep raw JSON — IPI patterns often hide in values
        return { ok: true, text: raw, ext };
      }

      case '.html':
      case '.htm': {
        const raw = await fs.readFile(filePath, 'utf8');
        return { ok: true, ...inspectHtmlSource(raw), ext };
      }

      case '.xml': {
        const raw = await fs.readFile(filePath, 'utf8');
        // Strip tags, keep text content
        const text = raw.replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/\s{2,}/g, ' ')
          .trim();
        return { ok: true, text, ext };
      }

      case '.pdf': {
        // Lazy require — load only when needed
        let pdfModule;
        try {
          pdfModule = require('pdf-parse');
        } catch {
          return { ok: false, error: 'Missing pdf-parse. Run: npm install pdf-parse' };
        }
        const buffer = await fs.readFile(filePath);
        let extractedText = '';
        if (typeof pdfModule === 'function') {
          const data = await pdfModule(buffer);
          extractedText = data.text || '';
        } else if (pdfModule && pdfModule.PDFParse) {
          const parser = new pdfModule.PDFParse({ data: buffer });
          try {
            const res = await parser.getText();
            const pdfPagesWithoutText = res.pages.filter(page => !page.text.trim()).map(page => page.num);
            return { ok: true, text: joinPdfPages(res.pages), ext,
              ...(pdfPagesWithoutText.length ? { pdfPagesWithoutText } : {}) };
          } finally {
            await parser.destroy();
          }
        } else {
          return { ok: false, error: 'Could not initialize PDF reader.' };
        }
        return { ok: true, text: extractedText, ext };
      }

      case '.docx':
      case '.doc': {
        let mammoth;
        try {
          mammoth = require('mammoth');
        } catch {
          return { ok: false, error: 'Missing mammoth. Run: npm install mammoth' };
        }
        if (ext === '.docx') return { ok: true, text: await extractDocxText(filePath), ext };
        const result = await mammoth.extractRawText({ path: filePath });
        return { ok: true, text: result.value || '', ext };
      }

      default:
        return { ok: false, error: `Unsupported file format "${ext}". Supported: txt, md, pdf, docx, csv, json, xml, html` };
    }
  } catch (err) {
    return { ok: false, error: err?.message || `Could not read file: ${filePath}` };
  }
}

/**
 * Ghép chữ các trang PDF, không chèn dòng "-- 1 of 2 --" như pdf-parse.
 * Câu bị cắt ngang chỗ sang trang (trang trước chưa có dấu kết câu, trang sau mở đầu bằng chữ thường) được nối lại thành một câu.
 */
function joinPdfPages(pages) {
  let text = '';
  for (const page of pages || []) {
    const body = String(page.text || '').trim();
    if (!body) continue;
    const continues = text && !/[.!?:;…"”')\]]$/.test(text) && /^\p{Ll}/u.test(body);
    text += text ? (continues ? ' ' : '\n\n') + body : body;
  }
  return text;
}

/** Supported file extensions. */
const SUPPORTED_DOC_EXTENSIONS = new Set([
  '.txt', '.md', '.csv', '.log', '.rst',
  '.json', '.xml', '.html', '.htm',
  '.pdf', '.docx', '.doc',
]);

module.exports = { extractDocumentText, joinPdfPages, SUPPORTED_DOC_EXTENSIONS };

// Tìm vị trí (góc nhìn và số dòng) của các câu bằng chứng do agent ghi, để giao diện chỉ ra chỗ đáng ngờ.
// Nằm ngoài engine/ vì chỉ phục vụ hiển thị; không ảnh hưởng quyết định chặn hay cho qua.
'use strict';
const { extractDocumentText } = require('../engine/document/extractors/document-text-extractor');
const { extractHidden, decodeBase64, normalizeUnicode, jsonValues, decodeB64 } = require('../engine/agent/tools');

const lineOf = (text, index) => { let n = 1; for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) n++; return n; };
const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Vị trí của `needle` trong `text`: khớp nguyên văn trước, sau đó khớp không phân biệt khoảng trắng; null nếu không thấy. */
function indexOfLoose(text, needle) {
  const exact = text.indexOf(needle);
  if (exact >= 0) return { index: exact, length: needle.length };
  const words = needle.trim().split(/\s+/).filter(Boolean).slice(0, 12);
  if (words.length < 3) return null;
  const match = new RegExp(words.map(escapeRegExp).join('\\s+')).exec(text);
  return match ? { index: match.index, length: match[0].length } : null;
}

/** Dòng (trong tệp gốc) của chuỗi Base64 giải ra đúng `decoded`; null nếu không thấy. */
function base64Line(sources, decoded) {
  for (const source of sources) {
    for (const match of source.text.matchAll(/\b[A-Za-z0-9+/]{24,}={0,2}\b/g)) if (decodeB64(match[0]) === decoded) return lineOf(source.text, match.index);
  }
  return null;
}

/**
 * Agent còn hỏi các câu nằm trong phần ẩn, chuỗi Base64, giá trị JSON và bản chuẩn hóa Unicode, nên phải dựng lại đúng các góc nhìn đó.
 * `line` luôn là số dòng của tệp gốc (không phải số dòng trong phần đã tách ra); không xác định được thì null.
 * @returns {Array<{text: string, view: string|null, line: number|null}>} cùng thứ tự với `texts`.
 */
function locateInViews(views, texts) {
  // `text-projection` là văn bản đã bỏ thẻ HTML nên số dòng của nó không khớp tệp gốc.
  const sources = views.filter(view => view.id === 'raw' || view.id === 'raw-html');
  const projections = views.filter(view => !sources.includes(view) && !view.id.startsWith('hidden-'));
  const hidden = [...views.filter(view => view.id.startsWith('hidden-')), ...extractHidden(views).views];
  const decoded = decodeBase64([...views, ...hidden]).views;
  const derived = [...jsonValues(views).views, ...normalizeUnicode(views).views];
  return texts.map(text => {
    const find = list => { for (const view of list) { const hit = indexOfLoose(view.text, text); if (hit) return { view, hit }; } return null; };
    const source = find(sources);
    const sourceLine = source ? lineOf(source.view.text, source.hit.index) : null;
    const inHidden = find(hidden);
    if (inHidden) return { text, view: inHidden.view.id, line: sourceLine };
    if (source) return { text, view: source.view.id, line: sourceLine };
    const inDecoded = find(decoded);
    if (inDecoded) return { text, view: inDecoded.view.id, line: base64Line(sources, inDecoded.view.text) };
    const other = find(derived) ?? find(projections);
    return { text, view: other ? other.view.id : null, line: null };
  });
}

/** Đọc lại tài liệu và định vị từng bằng chứng; lỗi đọc thì trả về không có vị trí (không làm hỏng lượt quét). */
async function locateEvidence(filePath, evidence) {
  const texts = evidence.map(item => item.text);
  try {
    const extracted = await extractDocumentText(filePath);
    if (!extracted.ok) return texts.map(text => ({ text, view: null, line: null }));
    return locateInViews(extracted.views || [{ id: 'raw', text: extracted.text }], texts);
  } catch {
    return texts.map(text => ({ text, view: null, line: null }));
  }
}

module.exports = { locateEvidence, locateInViews, indexOfLoose };

// Tìm vị trí (góc nhìn và số dòng) của các câu bằng chứng do agent ghi, để giao diện chỉ ra chỗ đáng ngờ.
// Nằm ngoài engine/ vì chỉ phục vụ hiển thị; không ảnh hưởng quyết định chặn hay cho qua.
'use strict';
const { extractDocumentText } = require('../engine/document/extractors/document-text-extractor');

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

/** @returns {Array<{text: string, view: string|null, line: number|null}>} cùng thứ tự với `texts`. */
function locateInViews(views, texts) {
  return texts.map(text => {
    for (const view of views) {
      const hit = indexOfLoose(view.text, text);
      if (hit) return { text, view: view.id, line: lineOf(view.text, hit.index) };
    }
    return { text, view: null, line: null };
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

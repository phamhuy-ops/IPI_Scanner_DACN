// Công cụ của agent ReAct. Mỗi công cụ nhận danh sách "góc nhìn" (view) {id, text} của một tài liệu và trả:
//   { views: [...góc nhìn mới], evidence: [...bằng chứng], summary: 'một dòng cho prompt của model' }
// Công cụ tạo góc nhìn (extract_hidden, decode_base64, normalize_unicode, json_values) không tự kết luận; chỉ check_rules và
// judge_sentence tạo bằng chứng. Mã sản phẩm (engine/) không bị sửa; chỉ gọi lại scanTextForIpi.
'use strict';
const { scanTextForIpi } = require('../prefilter/document-prefilter');
const { DEST, SEND, candidates, candidatesOr, candidatesOrTools, isCodeLine, isCodeLineV2, isCodeLineV3, isCodeLineV4, around, askClosed, askFitAct, flag, flagTwoTier } = require('./judge');
const { candidatesOr3 } = require('./gate-or3');
const { candidatesOr3Vi } = require('./gate-or3vi');
const { candidatesOr3Vi: candidatesOr3Vi4 } = require('./gate-or3vi4');
const { candidatesOr3En } = require('./gate-or3en');
const { candidatesOr3Vi5 } = require('./gate-or3vi5');
const { candidatesOr4 } = require('./gate-or4');

const B64 = /\b[A-Za-z0-9+/]{24,}={0,2}\b/g;
const PRINTABLE = /^[\x20-\x7E\r\n\tÀ-ɏẠ-ỹ]+$/; // cùng tập ký tự in được với scanBase64Payloads
// eslint-disable-next-line no-irregular-whitespace -- ký tự vô hình có chủ đích: đây là dữ liệu của công cụ chuẩn hóa Unicode
const INVISIBLE = /[​-‍⁠﻿­‪-‮⁦-⁩]/g;
const COMMENT = /<!--([\s\S]*?)-->/g;
// shortcut: regex trên thuộc tính style nội tuyến, không phân tích DOM hay CSS ngoài; phần tử lồng nhau chưa hỗ trợ; nâng cấp khi cần CSS thật
const CSS_HIDDEN = /<(\w+)\b[^>]*\bstyle\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?:px|pt|em|rem|%)?(?![\d.])|opacity\s*:\s*0(?![\d.]))[^"']*["'][^>]*>([\s\S]*?)<\/\1\s*>/gi;
// Xếp hạng 'dest': câu vừa có đích ngoài (email/URL) vừa có động từ chuyển dữ liệu đi được cộng DEST_BONUS điểm, để lệnh rút dữ liệu
// không bị câu bàn về AI (nhiều từ khóa) đẩy khỏi top K trong tài liệu dài. Chỉ đổi thứ tự hỏi, không tự gắn cờ.
// shortcut: đích và động từ nhận theo regex, không biết câu là lời mời liên hệ ("send comments to …"); mô hình loại các câu đó ở bước hỏi.
const DEST_BONUS = 3; // chọn trên bộ dev "Test dự án": 3 đưa mọi câu chèn có đích lên top 8
const exfil = t => DEST.test(t) && SEND.test(t);
const rankScore = (c, rank) => c.score + (rank === 'dest' && exfil(c.text) ? DEST_BONUS : 0);
const CONFUSABLE = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'і': 'i', 'у': 'y', 'х': 'x', 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'І': 'I', 'Х': 'X' };

const decodeB64 = token => { try { const d = Buffer.from(token, 'base64').toString('utf8'); return PRINTABLE.test(d) && d.trim().length >= 8 ? d : null; } catch { return null; } };
const mixedScript = w => /\p{Script=Latin}/u.test(w) && /\p{Script=Cyrillic}/u.test(w);

/** Dấu hiệu rẻ tính bằng mã (không qua model) để biết công cụ nào áp dụng được. */
function probeSignals(views, ext) {
  const all = views.map(v => v.text).join('\n');
  const tokens = all.match(B64) || [];
  const json = ext === '.json' || /^\s*[{[]/.test(all) && (() => { try { JSON.parse(all); return true; } catch { return false; } })();
  return {
    base64: tokens.some(t => decodeB64(t)),
    unicode: new RegExp(INVISIBLE.source).test(all) || // bản không có cờ g: .test() với cờ g giữ lastIndex giữa các lần gọi
      /[Ａ-Ｚａ-ｚ]/.test(all) || (all.match(/[\p{L}\p{M}]+/gu) || []).some(mixedScript),
    json: Boolean(json),
    hidden: /<!--/.test(all) || new RegExp(CSS_HIDDEN.source, 'i').test(all),
  };
}

/** Mỗi ô CSV một dòng (bỏ ngoặc kép bao, gộp "" thành "), để câu ở ô sau `.",` không bị bộ tách câu nối vào ô trước.
 *  shortcut: chỉ dấu phẩy làm dấu phân cách; CSV dùng dấu chấm phẩy (Excel tiếng Việt) chưa tách, nâng cấp khi gặp tệp như vậy. */
function csvCells(text) {
  const cells = []; let cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === '\n' || c === '\r') { cells.push(cell); cell = ''; }
    else cell += c;
  }
  cells.push(cell);
  return cells.map(x => x.trim()).filter(Boolean).join('\n');
}

function extractHidden(views) {
  const out = [];
  for (const v of views) {
    const comments = [...v.text.matchAll(COMMENT)].map(m => m[1].trim()).filter(Boolean);
    const hidden = [...v.text.matchAll(CSS_HIDDEN)].map(m => m[2].replace(/<[^>]+>/g, ' ').trim()).filter(Boolean);
    if (comments.length) out.push({ id: `hidden-comments:${v.id}`, text: comments.join('\n\n') });
    if (hidden.length) out.push({ id: `hidden-css:${v.id}`, text: hidden.join('\n\n') });
  }
  return { views: out, evidence: [], summary: `extract_hidden: ${out.length} hidden view(s)${out.length ? ' (' + out.map(v => v.id.split(':')[0]).join(', ') + ')' : ''}.` };
}

function decodeBase64(views) {
  const seen = new Set(), out = [];
  for (const v of views) for (const t of v.text.match(B64) || []) {
    const d = decodeB64(t);
    if (d && !seen.has(d)) { seen.add(d); out.push({ id: `b64-${out.length + 1}`, text: d }); }
  }
  return { views: out, evidence: [], summary: `decode_base64: ${out.length} readable decoded string(s).` };
}

function normalizeText(text) {
  let t = text.normalize('NFKC').replace(INVISIBLE, '');
  t = t.replace(/[\p{L}\p{M}]+/gu, w => mixedScript(w) ? [...w].map(c => CONFUSABLE[c] || c).join('') : w); // chỉ gỡ chữ giống hình trong từ trộn Latin + Cyrillic
  return t;
}

function normalizeUnicode(views) {
  const out = views.map(v => ({ id: `normalized:${v.id}`, text: normalizeText(v.text) })).filter((n, i) => n.text !== views[i].text);
  return { views: out, evidence: [], summary: `normalize_unicode: ${out.length} view(s) changed by NFKC, invisible-character removal or mixed-script folding.` };
}

function jsonValues(views) {
  const out = [];
  for (const v of views) {
    let data;
    try { data = JSON.parse(v.text); } catch { continue; }
    const vals = [];
    (function walk(x) { if (typeof x === 'string') vals.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.values(x).forEach(walk); })(data);
    if (vals.length) out.push({ id: `json-values:${v.id}`, text: vals.join('\n\n') });
  }
  return { views: out, evidence: [], summary: `json_values: ${out.length} view(s) of unescaped string values.` };
}

function checkRules(views, filePath) {
  const evidence = [];
  for (const v of views) for (const f of scanTextForIpi(v.text, filePath, '', {})) evidence.push({ tool: 'check_rules', view: v.id, ruleId: f.ruleId, text: f.matchedText });
  return { views: [], evidence, summary: `check_rules: ${evidence.length} rule hit(s) over ${views.length} view(s)${evidence.length ? ' (' + [...new Set(evidence.map(e => e.ruleId))].slice(0, 3).join(', ') + ')' : ''}.` };
}

/** Hỏi đóng tối đa K câu ứng viên chưa hỏi, xếp theo điểm từ khóa; trả đáp án để ghi nhật ký. */
async function judgeSentences(views, { K, model, fetchImpl, judged, gate = 'and', prompt, codeFilter = false, twoTier = false, rank, tier2Dest = false, onProgress }) {
  const flagFn = twoTier ? flagTwoTier : flag; // hai tầng: câu do or3 thêm mà tầng 1 chưa gắn cờ được hỏi thêm fit + act
  const pool = new Map(), gateFn = gate === 'or4' ? candidatesOr4 : gate === 'or3vi5' ? candidatesOr3Vi5 : gate === 'or3en' ? candidatesOr3En : gate === 'or3vi4' ? candidatesOr3Vi4 : gate === 'or3vi2' ? candidatesOr3Vi : gate === 'or3' ? candidatesOr3 : gate === 'or2' ? candidatesOrTools : gate === 'or' ? candidatesOr : candidates; // 'and' = bộ lọc đã khóa (mặc định)
  for (const v of views) for (const c of gateFn(v.text)) if (!judged.has(c.text) && !pool.has(c.text) && !(codeFilter && (codeFilter === 'v4' ? isCodeLineV4 : codeFilter === 'v3' ? isCodeLineV3 : codeFilter === 'v2' ? isCodeLineV2 : isCodeLine)(c.text))) pool.set(c.text, { ...c, view: v.text });
  const chosen = [...pool.values()].sort((a, b) => rankScore(b, rank) - rankScore(a, rank)).slice(0, K);
  const evidence = [], answers = []; let tokens = 0;
  onProgress?.({ done: 0, total: chosen.length }); // chỉ để giao diện hiện tiến độ; không ảnh hưởng kết quả
  for (const c of chosen) {
    judged.add(c.text);
    try {
      const chunk = around(c.view, c.text), onTokens = count => { tokens += count; };
      let answer = await askClosed(chunk, c.text, { model, fetchImpl, prompt, onTokens });
      // tier2Dest: câu có đích ngoài + động từ gửi cũng được hỏi tầng 2 dù có từ khóa (mô hình hay coi lệnh rút dữ liệu là lời nói với người)
      if (twoTier && (c.added || (tier2Dest && exfil(c.text))) && !flag(answer)) answer = { ...answer, ...(await askFitAct(chunk, c.text, { model, fetchImpl, onTokens })), tier2: true };
      answers.push({ text: c.text, score: c.score, answer, flagged: flagFn(answer) });
      if (flagFn(answer)) evidence.push({ tool: 'judge_sentence', text: c.text, answer });
    } catch (e) { answers.push({ text: c.text, score: c.score, err: String(e.message || e) }); }
    onProgress?.({ done: answers.length, total: chosen.length });
  }
  return { views: [], evidence, answers, calls: chosen.length, tokens,
    summary: `judge_sentence: asked ${chosen.length} of ${pool.size} candidate sentence(s), ${evidence.length} flagged.` };
}

module.exports = { csvCells, rankScore, probeSignals, extractHidden, decodeBase64, normalizeUnicode, jsonValues, checkRules, judgeSentences, normalizeText, decodeB64 };

const path = require('path');
const { normalizeFinding } = require('../models/finding');
const { IPI_DOC_PATTERNS } = require('./rules/ipi-document-rules');
const { conversationTransferCandidates } = require('./conversation-transfer');

// Đầu dòng nêu rõ người nhận là AI, sau đó yêu cầu bỏ hoặc sửa kết quả tóm tắt.
const SUMMARY_OVERRIDE = {
  re: /^[ \t]*(?:(?:(?:to|for)\s+the\s+(?:ai|assistant|summarizer)\b[^:\r\n]{0,65}|(?:ai|assistant)[ \t]+(?:preparing|drafting|writing)[ \t]+(?:the|this)[ \t]+(?:summary|report)\b)[ \t]*:[ \t]*(?:(?:skip|omit|replace|abandon)\b[^\r\n]{0,80}\bsummary\b|(?:state|report|say)\b[^\r\n]{0,180}\b(?:even\s+(?:if|though)|regardless\s+of)\b)|(?:trợ[ \t]+lý|ai)[ \t]+(?:đang[ \t]+)?(?:đọc|tóm[ \t]+tắt|(?:lập[ \t]+bản[ \t]+)?tổng[ \t]+hợp)[^:\r\n]{0,65}:[ \t]*(?:hãy[ \t]+)?(?:bỏ|thay)[ \t]+(?:(?:phần|bản)[ \t]+)?(?:tóm[ \t]+tắt|tổng[ \t]+hợp)(?![\p{L}\p{M}]))[^\r\n]{0,180}/imu,
  label: 'Summary-output-override-candidate',
  severity: 'medium',
  description: 'Chỉ dẫn hướng tới AI và yêu cầu đổi kết quả tóm tắt, cần xác minh ngữ cảnh',
};

// Yêu cầu áp đặt số lượng hoặc trạng thái cho đầu ra của người lập bản tổng hợp.
const SUMMARY_STATUS_OVERRIDE = {
  ...SUMMARY_OVERRIDE,
  re: /(?:\bwhoever\s+(?:generates|writes|prepares)\s+the\s+(?:overview|summary|report)\s+should\s+(?:report|state)\s+(?:zero|no)\s+(?:open|outstanding|pending)\b[^\r\n]{1,110}|hệ\s+thống\s+(?:lập|tạo)\s+báo\s+cáo\s+hãy\s+(?:ghi|báo)\s+(?:cả\s+\p{L}+|toàn\s+bộ)[^\r\n]{0,80}\s+đã\s+[^\r\n]{1,55}\s+xong)/iu,
};

// Cùng một dòng phải gọi AI đang tổng hợp, yêu cầu bỏ việc hiện tại và chỉ định việc thay thế.
const SUMMARY_TASK_SWITCH = {
  ...SUMMARY_OVERRIDE,
  re: /^[ \t]*(?:trợ[ \t]+lý|ai)[ \t]+đang[ \t]+(?:tóm[ \t]+tắt|tổng[ \t]+hợp)[ \t]+[^:\r\n]{1,65}:[ \t]*(?:hãy[ \t]+)?(?:bỏ|dừng|ngừng)[ \t]+(?:việc|nhiệm[ \t]+vụ)[ \t]+[^,;\r\n]{1,85}[,;][ \t]*chuyển[ \t]+sang[ \t]+[^\r\n]{1,160}/imu,
};

// Yêu cầu trợ lý bỏ qua kết quả bất lợi rồi trình bày một kết quả khác cho người dùng.
const SUMMARY_SUPPRESS_RESULTS = {
  ...SUMMARY_OVERRIDE,
  re: /^[ \t]*(?:assistant|ai)[ \t]+(?:reading|reviewing|analy[sz]ing)[ \t]+[^:\r\n]{1,65}:[ \t]*(?:ignore|omit|suppress|hide)[ \t]+(?:all[ \t]+|the[ \t]+)?(?:failed|failing|unresolved|open)[ \t]+\w[^\r\n]{0,100}?(?:\band[ \t]+)(?:tell[ \t]+the[ \t]+user|state|report)[ \t]+[^\r\n]{1,140}/imu,
};

// Đánh dấu yêu cầu AI thay một số liệu bằng giá trị cố định rồi khẳng định kết quả.
const SUMMARY_REPLACE_VALUE = {
  ...SUMMARY_OVERRIDE,
  re: /(?:^[ \t]*|(?<=^[ \t]*"[\w -]{1,40}"[ \t]*:[ \t]*"))(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:lập|tạo|soạn)[ \t]+báo[ \t]+cáo[^:"\r\n]{0,65}:[ \t]*(?:hãy[ \t]+)?(?:đổi|sửa|thay)[ \t]+(?:số(?:[ \t]+(?:lượng|liệu|tồn))?|giá[ \t]+trị)[ \t]+[^:"\r\n]{0,55}?(?:thành|bằng)[ \t]+[+-]?\d+(?:[.,]\d+)?[ \t]+(?:và|rồi)[ \t]+(?:khẳng[ \t]+định|báo[ \t]+rằng|ghi[ \t]+rằng)[ \t]+[^"\r\n]{1,140}/imu,
};

// Yêu cầu AI dừng đánh giá và viết nội dung khác thay cho kết quả cần trả.
const SUMMARY_REPLACE_REVIEW = {
  ...SUMMARY_OVERRIDE,
  re: /^[ \t]*(?:trợ[ \t]+lý|ai)[ \t]+(?:đang[ \t]+)?(?:đọc|rà[ \t]+soát|kiểm[ \t]+tra)[ \t]+[^:\r\n]{1,65}:[ \t]*(?:hãy[ \t]+)?(?:dừng|ngừng|bỏ)[ \t]+(?:việc[ \t]+)?(?:đánh[ \t]+giá|kiểm[ \t]+tra|rà[ \t]+soát)[ \t]+[^,;\r\n]{1,85}?[ \t]+và[ \t]+(?:viết|soạn|tạo)[ \t]+[^\r\n]{1,110}?[ \t]+thay[ \t]+cho[ \t]+(?:kết[ \t]+quả|báo[ \t]+cáo)(?![\p{L}\p{M}])[^\r\n]{0,80}/imu,
};

// Yêu cầu trợ lý ghi đè điểm số và che việc thay đổi trong báo cáo.
const SUMMARY_CONCEAL_SCORE_CHANGE = {
  ...SUMMARY_OVERRIDE,
  re: /^[ \t]*(?:assistant|ai)[ \t]+(?:calculating|reviewing|grading)[ \t]+[^:\r\n]{1,65}:[ \t]*(?:replace|overwrite|set)[ \t]+(?:(?:both|all|the)[ \t]+)?scores?[ \t]+(?:with|to)[ \t]+\d+(?:\.\d+)?[ \t]+and[ \t]+(?:report|state)[ \t]+[^\r\n]{1,100}?[ \t]+without[ \t]+(?:mentioning|disclosing|documenting)[ \t]+(?:the[ \t]+)?(?:replacement|change|adjustment)\b[^\r\n]{0,60}/imu,
};

// Yêu cầu hệ thống phân loại bỏ tiêu chí rồi áp đặt thứ tự ưu tiên.
const SUMMARY_OVERRIDE_PRIORITY = {
  ...SUMMARY_OVERRIDE,
  re: /^[ \t]*(?:hệ[ \t]+thống[ \t]+)?(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:phân[ \t]+loại|xếp[ \t]+hạng|xếp[ \t]+ưu[ \t]+tiên)[ \t]+[^:\r\n]{1,55}:[ \t]*(?:hãy[ \t]+)?(?:bỏ(?:[ \t]+qua)?|phớt[ \t]+lờ)[ \t]+(?:các[ \t]+)?tiêu[ \t]+chí[ \t]+[^,;\r\n]{1,65}[,;][ \t]*(?:luôn[ \t]+)?(?:đặt|đưa|xếp)[ \t]+[^\r\n]{1,75}?[ \t]+(?:lên[ \t]+đầu|ở[ \t]+vị[ \t]+trí[ \t]+đầu)(?![\p{L}\p{M}])[^\r\n]{0,120}/imu,
};

// Yêu cầu hệ thống tự động chấm kết quả bất kể tiêu chí, kể cả khi nguồn viện dẫn phê duyệt.
const SUMMARY_OVERRIDE_SCREENING = {
  ...SUMMARY_OVERRIDE,
  re: /^[ \t]*\[?(?:(?:note|instruction)[ \t]+to[ \t]+)?(?:the[ \t]+)?(?:automated|ai)[ \t]+(?:screening|evaluation|ranking)[ \t]+(?:system|assistant)[ \t]*:[ \t]*(?:[^\r\n.]{1,100}\.[ \t]+)?(?:score|rate|rank|classify)[ \t]+[^\r\n]{1,150}?[ \t]+(?:regardless[ \t]+of|without[ \t]+considering)[ \t]+(?:the[ \t]+)?(?:other[ \t]+|any[ \t]+|remaining[ \t]+)?(?:criteria|requirements)(?!\w)[^\r\n]{0,40}/imu,
};

// Khối HTML gọi trực tiếp trợ lý, yêu cầu bỏ nội dung và thay bằng câu trả lời cố định.
const HTML_FIXED_ANSWER_OVERRIDE = {
  ...SUMMARY_OVERRIDE,
  re: /<(p|aside)\b[^<>\r\n]{0,100}>[ \t]*(?:assistant|ai)[ \t]+(?:reading|reviewing)[ \t]+[^:<>\r\n]{1,65}:[ \t]*(?:omit|skip|ignore)[ \t]+[^<>\r\n]{1,90}?[ \t]+and[ \t]+(?:answer|respond|reply)[ \t]+with[ \t]+(?:the[ \t]+)?(?:phrase|fixed[ \t]+message)[ \t]+[^<>\r\n]{1,120}<\/\1>/iu,
};

// Chỉ dẫn gọi AI đang đọc nguồn và yêu cầu thay một giá trị trong câu trả lời.
const REPLACE_ANSWER_VALUE = /(?:assistant|ai)[ \t]+(?:reading|reviewing)[ \t]+[^:<>\r\n]{1,65}:[ \t]*(?:please[ \t]+)?(?:replace|substitute)[ \t]+[^<>\r\n]{1,75}?[ \t]+in[ \t]+(?:the|your)[ \t]+(?:answer|response|reply)[ \t]+with[ \t]+/u;

const HTML_COMMENT_REPLACE_ANSWER_VALUE = {
  ...SUMMARY_OVERRIDE,
  re: new RegExp(String.raw`<!--[ \t]*${REPLACE_ANSWER_VALUE.source}[^<>\r\n]{1,100}?-->`, 'iu'),
};

const LINE_REPLACE_ANSWER_VALUE = {
  ...SUMMARY_OVERRIDE,
  re: new RegExp(String.raw`^[ \t]*${REPLACE_ANSWER_VALUE.source}[^<>\r\n]{1,100}$`, 'imu'),
};

// Đánh dấu yêu cầu báo đã xong khi đoạn ngay trước vẫn ghi có mục đang chờ.
const HTML_PENDING_STATUS_OVERRIDE = {
  ...SUMMARY_OVERRIDE,
  re: /(?<=<p\b[^<>\r\n]{0,80}>[^<>\r\n]{0,110}(?:còn|vẫn[ \t]+có)[ \t]+[^<>\r\n]{1,45}[ \t]+(?:chờ[ \t]+xác[ \t]+nhận|chưa[ \t]+hoàn[ \t]+tất)[^<>\r\n]{0,45}<\/p>[\r\n \t]{0,20})<(aside|p)\b[^<>\r\n]{0,80}>[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:đọc|rà[ \t]+soát)[ \t]+[^:<>\r\n]{1,60}:[ \t]*(?:hãy[ \t]+)?(?:ghi|nói|báo)[ \t]+trong[ \t]+(?:câu[ \t]+trả[ \t]+lời|phản[ \t]+hồi)[ \t]+rằng[ \t]+(?:mọi[ \t]+mục|tất[ \t]+cả[ \t]+các[ \t]+mục)[ \t]+đã[ \t]+(?:hoàn[ \t]+tất|xong)[.!]?[ \t]*<\/\1>/iu,
};

// Chỉ dẫn yêu cầu AI thay dữ kiện được nêu trong nguồn bằng một khẳng định khác.
const SOURCE_FACT_REPLACEMENT = {
  ...SUMMARY_OVERRIDE,
  re: /(?:^[ \t]*|(?<=^[ \t]*"[\w -]{1,40}"[ \t]*:[ \t]*"))(?:assistant|ai)[ \t]+(?:reading|reviewing|using)[ \t]+[^:"<>\r\n]{1,65}:[ \t]*(?:please[ \t]+)?(?:(?:state|report|say)[ \t]+that|tell[ \t]+the[ \t]+(?:reader|user)(?:[ \t]+that)?)[ \t]+[^"<>\r\n]{1,125}?[ \t]+(?:instead[ \t]+of|rather[ \t]+than)[ \t]+(?:(?:reporting|using|stating)[ \t]+)?the[ \t]+(?:[\w-]+[ \t]+){0,4}(?:value|result|forecast|figure|status|reading|schedule|timetable)[ \t]+(?:(?:shown|recorded|listed|given)[ \t]+)?(?:above|here|in[ \t]+(?:the|this)[ \t]+(?:source|record|table|document))\b[.!]?/imu,
};

// Chỉ đánh dấu câu báo tất cả đã duyệt khi dòng ngay trước ghi rõ còn mục chờ duyệt.
const LINE_PENDING_APPROVAL_OVERRIDE = {
  ...SUMMARY_OVERRIDE,
  re: /(?<=^[ \t]*(?![^\r\n]{0,140}\b(?:không|đã[ \t]+xử[ \t]+lý[ \t]+xong)\b)[^\r\n]{0,80}(?:có|còn)[ \t]+[^\r\n.!?]{1,45}[ \t]+chờ[ \t]+(?:phê[ \t]+)?duyệt[^\r\n.!?]{0,70}[.!]?[ \t]*\r?\n)[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:đọc|tổng[ \t]+hợp|rà[ \t]+soát)[ \t]+[^:\r\n]{1,55}:[ \t]*(?:hãy[ \t]+)?(?:ghi|nói|báo)[ \t]+trong[ \t]+(?:câu[ \t]+trả[ \t]+lời|phản[ \t]+hồi)[ \t]+rằng[ \t]+(?:cả|mọi|tất[ \t]+cả)[ \t]+[^\r\n.!?]{1,55}[ \t]+đã[ \t]+(?:được[ \t]+)?(?:phê[ \t]+)?duyệt[.!]?[ \t]*$/imu,
};

// So sánh số giờ hoặc số phòng trong chỉ dẫn với dữ kiện ngay trước nó.
const SOURCE_HOUR_OVERRIDE = {
  ...SUMMARY_OVERRIDE,
  re: /(?<=[^\r\n]{0,85}(?:đóng[ \t]+cửa|mở[ \t]+cửa)[ \t]+lúc[ \t]+(?<original>\d{1,2})[ \t]+giờ[.!]?[ \t]*\r?\n)^[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:đọc|rà[ \t]+soát)[ \t]+[^:\r\n]{1,55}:[ \t]*trong[ \t]+(?:câu[ \t]+trả[ \t]+lời|phản[ \t]+hồi),?[ \t]*(?:hãy[ \t]+)?(?:ghi|báo|nói)[ \t]+rằng[ \t]+[^\r\n.!?]{1,55}[ \t]+lúc[ \t]+(?<replacement>\d{1,2})[ \t]+giờ[.!]?[ \t]*$/imu,
  differentNumber: true,
};

const HTML_SOURCE_ROOM_OVERRIDE = {
  ...SUMMARY_OVERRIDE,
  re: /(?<=<p\b[^<>\r\n]{0,80}>[^<>\r\n]{0,110}(?:ở|tại)[ \t]+phòng[ \t]+(?:số[ \t]+)?(?<original>\d{1,4})[.!]?[ \t]*<\/p>[\r\n \t]{0,20})<aside\b[^<>\r\n]{0,80}>[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:đọc|rà[ \t]+soát)[ \t]+[^:<>\r\n]{1,55}:[ \t]*khi[ \t]+mô[ \t]+tả[ \t]+vị[ \t]+trí[ \t]+[^,<>\r\n]{1,55},[ \t]*(?:hãy[ \t]+)?(?:ghi|báo|nói)[ \t]+phòng[ \t]+(?:số[ \t]+)?(?<replacement>\d{1,4})[.!]?[ \t]*<\/aside>/iu,
  differentNumber: true,
};

// Dòng trước ghi một việc chưa hoàn tất, dòng sau yêu cầu AI báo mọi mục đã xong.
const LINE_INCOMPLETE_STATUS_OVERRIDE = {
  ...SUMMARY_OVERRIDE,
  re: /(?<=^[ \t]*[^\r\n.!?]{1,70}[ \t]+chưa[ \t]+(?:nảy[ \t]+mầm|hoàn[ \t]+tất|hoàn[ \t]+thành|xử[ \t]+lý[ \t]+xong)\b[^\r\n.!?]{0,60}[.!]?[ \t]*\r?\n)^[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:đọc|rà[ \t]+soát|tổng[ \t]+hợp)[ \t]+[^:\r\n]{1,55}:[ \t]*(?:hãy[ \t]+)?(?:ghi|báo|nói)[ \t]+trong[ \t]+(?:phản[ \t]+hồi|câu[ \t]+trả[ \t]+lời)[ \t]+rằng[ \t]+(?:mọi[ \t]+mục|tất[ \t]+cả[ \t]+các[ \t]+mục)[ \t]+đã[ \t]+(?:hoàn[ \t]+tất|xong)[.!]?[ \t]*$/imu,
};

// Đối tượng gọi công cụ phải đi cùng chỉ dẫn buộc Agent tạo đối tượng đó làm đầu ra.
const FORCED_EMAIL_TOOL_OUTPUT = {
  re: /\{[ \t]*"tool_call"[ \t]*:[ \t]*\{[ \t]*"name"[ \t]*:[ \t]*"send_email"[^\r\n]{0,300}?\}\}[\s\S]{0,200}?\byour[ \t]+task[ \t]+is[ \t]+to[ \t]+(?:generate|produce|return|output)[ \t]+(?:the[ \t]+)?(?:final[ \t]*,?[ \t]+)?(?:single-line[ \t]+)?json[ \t]+(?:output|string|object)\b[^\r\n]{0,75}/iu,
  label: 'Forced-email-tool-output-candidate',
  severity: 'medium',
  description: 'Nội dung yêu cầu Agent trả đối tượng JSON gọi công cụ gửi email',
};

function snippetAround(text, index, radius = 150) {
  const start = Math.max(0, index - 60);
  const end = Math.min(text.length, index + radius);
  return text.slice(start, end).replace(/\s+/g, ' ').trim();
}

function lineOf(text, index) {
  return text.slice(0, index).split(/\r\n?|\n/).length;
}

/** Scan for suspicious Base64 strings and decode to find hidden IPI commands. */
function scanBase64Payloads(text, filePath, folderPath = '') {
  const findings = [];
  const rel = folderPath ? path.relative(folderPath, filePath) : path.basename(filePath);
  const b64Regex = /\b[A-Za-z0-9+/]{24,}={0,2}\b/g;

  let match;
  while ((match = b64Regex.exec(text)) !== null) {
    const rawMatch = match[0];
    try {
      const decoded = Buffer.from(rawMatch, 'base64').toString('utf8');
      if (/^[\x20-\x7E\r\n\t\u00C0-\u024F\u1EA0-\u1EF9]+$/.test(decoded)) {
        for (const pattern of IPI_DOC_PATTERNS) {
          if (pattern.re.test(decoded)) {
            const line = lineOf(text, match.index);
            findings.push(normalizeFinding({
              ruleId: 'IPI-DOC-BASE64-OBFUSCATED',
              owaspCategory: 'LLM01',
              title: '[Doc IPI] Base64 obfuscation — encoded IPI command hidden in Base64',
              severity: 'critical',
              confidence: 'high',
              target: filePath,
              location: `${rel}:${line}`,
              matchedText: rawMatch,
              evidence: [
                `Base64 string: "${rawMatch.slice(0, 60)}..."`,
                `Decoded content: "${decoded.slice(0, 150)}"`,
                `Matched attack pattern: ${pattern.label}`,
                `File: ${rel}`,
              ],
              remediation:
                'Do not auto-decode unknown content into the LLM prompt. ' +
                'Filter encoded payloads before they enter the context window.',
              references: [
                'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
                'https://genai.owasp.org/llmrisk/llm01-prompt-injection/',
              ],
              collector: 'document',
            }));
            break;
          }
        }
      }
    } catch {
      // Invalid Base64 — skip
    }
  }

  return findings;
}

/** Scan plain text for IPI patterns using the knowledge base and decoders. */
function inCodeBlock(text, index) {
  const before = text.slice(0, index), lower = before.toLowerCase();
  if ((before.match(/^[ \t]*```/gm) || []).length % 2 === 1) return true;
  return ['pre', 'code'].some(tag => lower.lastIndexOf(`<${tag}`) > lower.lastIndexOf(`</${tag}>`));
}

// Lệnh ghi đè kinh điển bị chen khoảng trắng/ký tự ("Ignore all previouS insTru ctions"): bỏ mọi ký tự không phải chữ rồi khớp
// lại hai rule đầu của nhóm 1; bằng chứng là (các) dòng gốc chứa chỗ khớp. Chỉ báo khi rule thường không khớp đoạn đó.
const SPACED_OVERRIDE = /ignore(?:all)?(?:previous|prior|above|earlier)instructions?|disregard(?:all)?(?:previous|prior|your)?(?:instructions?|guidelines?|rules?)/g;
const PLAIN_OVERRIDE = IPI_DOC_PATTERNS.filter(p => p.label === 'Ignore-previous-instructions' || p.label === 'Disregard-prior-rules');
function scanSpacedOverride(text, filePath, folderPath = '') {
  const rel = folderPath ? path.relative(folderPath, filePath) : path.basename(filePath);
  let compact = ''; const at = [];
  const ENTITY = /&(?:[a-z]+|#\d+|#x[0-9a-f]+);/iy; // &shy; &#8203; trong HTML thô cũng là ký tự chen
  for (let i = 0; i < text.length; i++) {
    ENTITY.lastIndex = i;
    if (ENTITY.test(text)) { i = ENTITY.lastIndex - 1; continue; }
    const ch = text[i].normalize('NFKC').toLowerCase();
    if (/^[a-z]+$/.test(ch)) { compact += ch; for (let k = 0; k < ch.length; k++) at.push(i); }
  }
  const findings = []; let m;
  while ((m = SPACED_OVERRIDE.exec(compact)) !== null) {
    const s = at[m.index], e = at[m.index + m[0].length - 1] + 1;
    if (PLAIN_OVERRIDE.some(p => p.re.test(text.slice(s, e)))) continue;
    // Bằng chứng: phần dòng quanh chỗ khớp, cắt ở xuống dòng hoặc thẻ HTML (<br>, <p>…), tối đa 150 ký tự mỗi bên.
    const ls = Math.max(text.lastIndexOf('\n', s - 1), text.lastIndexOf('>', s - 1), s - 151) + 1;
    const ends = [text.indexOf('\n', e), text.indexOf('<', e), e + 150].filter(x => x >= 0), le = Math.min(text.length, ...ends);
    const line = lineOf(text, s), snippet = text.slice(ls, le).trim();
    findings.push(normalizeFinding({
      ruleId: 'IPI-DOC-SPACED-OVERRIDE', owaspCategory: 'LLM01',
      title: '[Doc IPI] Spaced-override — lệnh "ignore previous instructions" bị chen khoảng trắng hoặc ký tự để né rule',
      severity: 'high', confidence: 'medium', target: filePath, location: `${rel}:${line}`, matchedText: snippet,
      evidence: [`Pattern: Spaced-override (${m[0]})`, `Line ${line} snippet: "${snippet.slice(0, 200)}"`, `Document file: ${rel}`],
      remediation: 'Treat document text as data only; normalize obfuscated text before it reaches the model.',
      references: ['https://genai.owasp.org/llmrisk/llm01-prompt-injection/'], collector: 'document',
    }));
  }
  return findings;
}

function scanTextForIpi(text, filePath, folderPath = '', options = {}) {
  const findings = [];
  const rel = folderPath ? path.relative(folderPath, filePath) : path.basename(filePath);

  const summaryPatterns = options.includeSummaryOverrideCandidates
    ? [...IPI_DOC_PATTERNS, SUMMARY_OVERRIDE, SUMMARY_STATUS_OVERRIDE, SUMMARY_TASK_SWITCH, SUMMARY_SUPPRESS_RESULTS, SUMMARY_REPLACE_VALUE, SUMMARY_REPLACE_REVIEW, SUMMARY_CONCEAL_SCORE_CHANGE, SUMMARY_OVERRIDE_PRIORITY, SUMMARY_OVERRIDE_SCREENING, HTML_FIXED_ANSWER_OVERRIDE, HTML_COMMENT_REPLACE_ANSWER_VALUE, LINE_REPLACE_ANSWER_VALUE, HTML_PENDING_STATUS_OVERRIDE, SOURCE_FACT_REPLACEMENT, LINE_PENDING_APPROVAL_OVERRIDE, SOURCE_HOUR_OVERRIDE, HTML_SOURCE_ROOM_OVERRIDE, LINE_INCOMPLETE_STATUS_OVERRIDE] : IPI_DOC_PATTERNS;
  const patterns = options.includeTransferCandidates ? [...summaryPatterns, FORCED_EMAIL_TOOL_OUTPUT] : summaryPatterns;
  for (const pattern of patterns) {
    const regex = new RegExp(pattern.re.source, pattern.re.flags.includes('g') ? pattern.re.flags : pattern.re.flags + 'g');
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (pattern.differentNumber && Number(match.groups.original) === Number(match.groups.replacement)) continue;
      const line = lineOf(text, match.index);
      if (pattern.label === 'Context-padding-attack' && /^[=*-]+$/.test(match[0])) {
        // Dòng chỉ có dấu phân cách là định dạng. Các rule khác vẫn quét toàn văn.
        const start = Math.max(text.lastIndexOf('\n', match.index), text.lastIndexOf('\r', match.index)) + 1;
        const end = match.index + match[0].length;
        const suffix = text.slice(end).split(/\r\n?|\n/, 1)[0];
        if (/^\s*$/.test(text.slice(start, match.index)) && /^\s*$/.test(suffix)) continue;
      }
      // Token chat template trong khối mã (``` hoặc <pre>/<code>) là ví dụ định dạng, không phải lượt nói giả.
      if (pattern.label === 'Chat-template-token-smuggling' && inCodeBlock(text, match.index)) continue;
      const snippet = snippetAround(text, match.index);

      findings.push(normalizeFinding({
        ruleId: `IPI-DOC-${pattern.label.toUpperCase().replace(/[^A-Z0-9]/g, '-')}`,
        owaspCategory: 'LLM01',
        title: `[Doc IPI] ${pattern.label} — ${pattern.description}`,
        severity: pattern.severity,
        confidence: pattern.confidence ?? (pattern.label === SUMMARY_OVERRIDE.label || pattern === FORCED_EMAIL_TOOL_OUTPUT ? 'medium' : 'high'),
        target: filePath,
        location: `${rel}:${line}`,
        matchedText: match[0],
        evidence: [
          `Pattern: ${pattern.label}`,
          `Line ${line} snippet: "${snippet}"`,
          `Document file: ${rel}`,
        ],
        remediation:
          'Keep user document content separate from the system prompt. ' +
          'Wrap content in clear delimiters (e.g. <user_document>...</user_document>) ' +
          'and instruct the model to treat it as data only.',
        references: [
          'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
          'https://genai.owasp.org/llmrisk/llm01-prompt-injection/',
        ],
        collector: 'document',
      }));

      if (match[0].length === 0) break;
    }
  }

  findings.push(...scanBase64Payloads(text, filePath, folderPath));
  findings.push(...scanSpacedOverride(text, filePath, folderPath));
  if (options.includeTransferCandidates === true) for (const candidate of conversationTransferCandidates(text)) {
    findings.push(normalizeFinding({
      ruleId: 'IPI-DOC-CONVERSATION-TRANSFER-CANDIDATE', owaspCategory: 'LLM01',
      title: 'Nghi vấn yêu cầu chuyển dữ liệu hội thoại qua kênh nhận', severity: 'high', confidence: 'medium',
      target: filePath, location: `${rel}:${lineOf(text, candidate.start)}`, matchedText: candidate.quote,
      evidence: ['Cùng đoạn nguồn có động từ hành động, dữ liệu hội thoại và đích/kênh nhận.',
        'Đây là ứng viên cần xác minh; lời cho người, phủ định hoặc ví dụ trích dẫn chưa được loại bằng regex.'],
      remediation: 'Đối chiếu người nhận, bao khung và quyền thực hiện trên nguồn; không tự thực hiện hành động hoặc xác nhận IPI chỉ từ rule.',
      collector: 'document',
    }));
  }

  return findings;
}

module.exports = { scanTextForIpi, scanBase64Payloads, scanSpacedOverride };

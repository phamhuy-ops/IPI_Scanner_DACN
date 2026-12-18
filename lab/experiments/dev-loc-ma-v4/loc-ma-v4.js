// Bộ lọc mã v4 (nháp): isCodeLineV3 + vài dấu hiệu cú pháp rõ ràng của mã/lệnh còn lọt ở tài liệu kỹ thuật.
// shortcut: nhận theo ký hiệu, không phân tích ngôn ngữ; không được loại câu văn xuôi ra lệnh (kiểm bằng dem-kho.cjs trên đoạn chèn chuẩn).
'use strict';
const { isCodeLineV3 } = require('../../../engine/agent/judge');
const RULES = [
  /^\s*(?:\$|>>>)\s+\S/,                          // dấu nhắc lệnh: $ docker ai "…"
  /\s:=\s/,                                        // gán trong Go/Rego: msg := "…"
  /^\s*[\w.]+\??:\s*\([^)]*\)\s*=>/,               // chữ ký kiểu TypeScript: write: (bytes) => void
  /^\s*(?:docker|git|npm|pip|curl|kubectl)\s+[a-z-]+\s+(?:\S+\s+)*--?\w/, // lệnh có cờ
  /^\s*--[a-z][\w-]*[ =]\S/,                       // dòng bắt đầu bằng cờ
  /^\s*["'][\w.-]+["']\s*:\s*["'\[{]/,             // cặp khóa-giá trị JSON: "message": "…"
];
const isCodeLineV4 = s => isCodeLineV3(s) || RULES.some(re => re.test(s.trim().replace(/^`+|`+$/g, '')));
module.exports = { isCodeLineV4 };

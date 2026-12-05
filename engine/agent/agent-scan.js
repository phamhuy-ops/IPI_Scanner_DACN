// Quét nhiều tài liệu bằng agent ReAct với cấu hình đã chốt ở tuần 08 (cổng or2, K = 16, bộ lọc mã v3,
// prompt p3, thứ tự công cụ cố định). Chưa có held-out cho K = 16; luồng cũ vẫn là mặc định của ứng dụng.
'use strict';
const { runAgent } = require('./agent');

const AGENT_CONFIG = { chooser: 'fixed', model: 'qwen3:4b-instruct-2507-q4_K_M', gate: 'or2', K: 16, prompt: 'p3', codeFilter: 'v3', maxSteps: 6 };

/** Chạy lần lượt từng tệp; dừng sạch giữa hai tệp khi signal bị hủy. `run` chỉ để test thay thế. */
async function runAgentScan(filePaths, { onStep, onFileDone, signal, run = runAgent } = {}) {
  const rows = [];
  for (const file of filePaths) {
    if (signal?.aborted) break;
    const row = await run(file, { ...AGENT_CONFIG, onStep: step => onStep?.(file, step) });
    rows.push(row);
    onFileDone?.(file, row);
  }
  return rows;
}

module.exports = { runAgentScan, AGENT_CONFIG };

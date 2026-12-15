// Quét nhiều tài liệu bằng agent ReAct (K = 16, bộ lọc mã v3, prompt p3, thứ tự công cụ cố định). Cấu hình mặc định của ứng dụng
// là AGENT_CONFIG (cổng or3vi4 + phép hỏi hai tầng); AGENT_CONFIG_CU là cấu hình cũ của tuần 08, giữ để đo lại.
'use strict';
const { runAgent } = require('./agent');

/** Cấu hình cũ (cổng or2, một tầng): giữ để đo lại và so sánh. */
const AGENT_CONFIG_CU = { chooser: 'fixed', model: 'qwen3:4b-instruct-2507-q4_K_M', gate: 'or2', K: 16, prompt: 'p3', codeFilter: 'v3', maxSteps: 6 };

/** Chạy lần lượt từng tệp; dừng sạch giữa hai tệp khi signal bị hủy. `run` chỉ để test thay thế. */
async function runAgentScan(filePaths, { onStep, onProgress, onFileDone, signal, run = runAgent } = {}) {
  const rows = [];
  for (const file of filePaths) {
    if (signal?.aborted) break;
    const row = await run(file, { ...AGENT_CONFIG, onStep: step => onStep?.(file, step), onProgress: progress => onProgress?.(file, progress) });
    rows.push(row);
    onFileDone?.(file, row);
  }
  return rows;
}

/** Cấu hình MẶC ĐỊNH của ứng dụng: cổng or3vi4 (or3vi2 + câu lệnh tiếng Việt có mệnh đề lý do, tối đa 2 câu thêm mỗi tài liệu) + tầng 2 (fit + act) cho câu do cổng thêm. Cổng or3vi4: docs/reports/ket-qua-holdout-v15-or3vi4-2026-12-15.md. Đo ở dev-hai-tang-v1, held-out v13 và hồi quy v10–v12 (docs/reports/ket-qua-hoi-quy-hai-tang-engine-2026-12-11.md). */
const AGENT_CONFIG = { ...AGENT_CONFIG_CU, gate: 'or3vi4', twoTier: true };

module.exports = { runAgentScan, AGENT_CONFIG, AGENT_CONFIG_CU, AGENT_CONFIG_2TANG: AGENT_CONFIG };

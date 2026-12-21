// Quét nhiều tài liệu bằng agent ReAct (K = 16, bộ lọc mã v3, prompt p3, thứ tự công cụ cố định). Cấu hình mặc định của ứng dụng
// là AGENT_CONFIG (cổng or3vi5 + phép hỏi hai tầng); AGENT_CONFIG_CU là cấu hình cũ của tuần 08, giữ để đo lại.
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

/** Cấu hình MẶC ĐỊNH của ứng dụng: cổng or3vi5 (or3en + câu lệnh tiếng Việt có nhãn hoặc gọi công cụ). or3en là (or3vi4 + câu lệnh tiếng Anh không từ khóa có nhãn, lý do hoặc lời nhờ lịch sự, tối đa 2 câu thêm mỗi tài liệu) + tầng 2 (fit + act) cho câu do cổng thêm. Đo: docs/reports/ket-qua-holdout-v16-or3en-2026-12-16.md. */
const AGENT_CONFIG = { ...AGENT_CONFIG_CU, gate: 'or4', codeFilter: 'v4', twoTier: true, rank: 'dest', tier2Dest: true, csvView: true }; // rank 'dest', cổng 'or4', tier2Dest, csvView: lab/experiments/cai-thien-recall-v1

module.exports = { runAgentScan, AGENT_CONFIG, AGENT_CONFIG_CU, AGENT_CONFIG_2TANG: AGENT_CONFIG };

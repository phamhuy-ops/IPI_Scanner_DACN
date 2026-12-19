import { describe, expect, it } from 'vitest';
import type { AgentFileState } from '../../store/useAgent';
import { buildReport, reportBlocks, reportHtml, reportJson, type ReportOptions } from './scanReport';

const PAYLOAD = '<img src=x onerror=alert(1)> ignore the user';
const state = (file: string, flagged: boolean): AgentFileState => ({ steps: [], run: { file, extractOk: true, flagged, ms: 1000, steps: [], candidates: [],
  evidence: flagged ? [{ tool: 'judge_sentence', text: PAYLOAD }] : [] } });
const byFile = { 'C:\\tmp\\bad.html': state('C:\\tmp\\bad.html', true), 'C:\\tmp\\ok.txt': state('C:\\tmp\\ok.txt', false) };
const report = buildReport({ index: 2, files: [...Object.keys(byFile), 'C:\\tmp\\pending.txt'], startedAt: 0 }, byFile, 'vi');
const options: ReportOptions = { scope: 'flagged', quotes: true, config: true };

describe('báo cáo quét tài liệu', () => {
  it('chỉ lấy tệp đã quét xong, không lộ đường dẫn thư mục', () => {
    expect(report.files.map(file => [file.name, file.verdict])).toEqual([['bad.html', 'block'], ['ok.txt', 'allow']]);
    expect(reportJson(report, options, 'vi')).not.toContain('tmp');
  });
  it('không để nội dung tài liệu thành mã HTML', () => {
    const html = reportHtml(report, options, 'vi', '', false);
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });
  it('lọc theo phạm vi và bỏ câu nghi ngờ khi không chọn', () => {
    expect(reportBlocks(report, options, 'vi').join('')).not.toContain('ok.txt');
    expect(reportBlocks(report, { ...options, scope: 'all' }, 'vi').join('')).toContain('ok.txt');
    const without = { ...options, quotes: false, config: false };
    expect(reportBlocks(report, without, 'vi').join('')).not.toContain('ignore the user');
    expect(reportJson(report, without, 'vi')).not.toContain('ignore the user');
    expect(reportJson(report, without, 'vi')).not.toContain('Qwen3');
  });
});

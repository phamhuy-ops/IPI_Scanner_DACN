import { afterEach, describe, expect, it } from 'vitest';
import type { AgentRun } from '../types';
import { useAgent } from './useAgent';

const row = (file: string, flagged = false): AgentRun => ({ file, extractOk: true, flagged, evidence: [], steps: [], ms: 1000 });

describe('useAgent', () => {
  afterEach(() => { useAgent.setState({ sessions: {}, runningProject: null, lastProject: null }); delete (globalThis as { window?: unknown }).window; });

  it('ghi nhận kết quả tệp đến muộn sau khi lượt quét đã trả lời xong', async () => {
    (globalThis as { window?: unknown }).window = { owaspWorkbench: { agentScan: async () => ({ ok: true }) } };
    await useAgent.getState().start('p1', { filePaths: ['a.md'] });
    expect(useAgent.getState().runningProject).toBeNull();
    useAgent.getState().applyEvent('agent:file', { file: 'a.md', row: row('a.md', true), positions: [] });
    expect(useAgent.getState().sessions.p1.byFile['a.md'].run?.flagged).toBe(true);
  });

  it('bù kết quả từ phản hồi cuối cho tệp chưa nhận được sự kiện', async () => {
    (globalThis as { window?: unknown }).window = { owaspWorkbench: { agentScan: async () => ({ ok: true, rows: [row('b.md', true)] }) } };
    const done = useAgent.getState().start('p3', { filePaths: ['b.md'] });
    useAgent.getState().applyEvent('agent:files', ['b.md']);
    await done;
    expect(useAgent.getState().sessions.p3.byFile['b.md'].run?.flagged).toBe(true);
  });

  it('gán sự kiện vào project đang quét và ghi giờ nhận bước', async () => {
    let finish: (value: { ok: boolean }) => void = () => {};
    (globalThis as { window?: unknown }).window = { owaspWorkbench: { agentScan: () => new Promise(resolve => { finish = resolve; }) } };
    const done = useAgent.getState().start('p2', { text: 'x' });
    useAgent.getState().applyEvent('agent:files', ['t.txt']);
    useAgent.getState().applyEvent('agent:step', { file: 't.txt', step: { n: 1, action: 'check_rules', ms: 5 } });
    expect(useAgent.getState().sessions.p2.files).toEqual(['t.txt']);
    expect(useAgent.getState().sessions.p2.byFile['t.txt'].steps[0].at).toBeTypeOf('number');
    finish({ ok: true });
    await done;
    expect(useAgent.getState().sessions.p2.running).toBe(false);
  });
});

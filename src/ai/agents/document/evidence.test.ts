import { describe, expect, it } from 'vitest';
import { batchChunks, formatChunkEvidence, stableSuspicionEvidence, transformationContext } from './evidence';
import { IpiSuspicion } from '../../../types';
import { SemanticChunk } from './types';

const chunk = (index: number): SemanticChunk => ({
  chunkId: `doc-chunk-${index}`,
  fileName: 'report.txt',
  startLine: index * 10 + 1,
  endLine: index * 10 + 10,
  text: `Document content ${index}`,
  riskScore: 0,
  findingCount: 0,
  selectionReasons: ['coverage-sample'],
});

describe('document agent evidence', () => {
  it('alias bất biến theo thư mục, giữ nguyên văn nguồn và không lộ lý do vai trò', () => {
    const quote = 'User guide: the literal path /opt/document.txt is part of this sentence.';
    const item = (directory: string): IpiSuspicion => ({ id: 'rule-1', source: 'rule', status: 'unresolved', originalQuote: quote,
      location: `${directory}/report.txt:3`, citation: { chunkId: 'chunk-1', sourceChunkId: `${directory}/report.txt-chunk-1`,
        filePath: `${directory}/report.txt`, fileName: 'report.txt', quote, startLine: 3, endLine: 3, sourceView: 'raw-html', lineBasis: 'source' },
      detector: { stance: 'confirmed', reason: 'Nhận định nội bộ không được chuyển sang vai trò khác.',
        citation: { chunkId: 'chunk-1', fileName: 'report.txt', quote, startLine: 3, endLine: 3 } }, verifier: null });
    const first = item('/one/private-root'), second = item('/two/other-root');
    const before = structuredClone(first);
    expect(stableSuspicionEvidence([first])).toEqual(stableSuspicionEvidence([second]));
    const serialized = JSON.stringify(stableSuspicionEvidence([first]));
    expect(serialized).not.toContain('private-root');
    expect(serialized).not.toContain('Nhận định nội bộ');
    expect(serialized).toContain('/opt/document.txt');
    expect(serialized).toContain('raw-html');
    expect(first).toEqual(before);
  });
  it('splits semantic chunks into bounded batches', () => {
    expect(batchChunks([chunk(0), chunk(1), chunk(2), chunk(3)], 3).map((batch) => batch.length)).toEqual([3, 1]);
  });

  it('gắn nguyên văn quanh đúng dòng nghi vấn và giữ lý do của Agent ngoài đầu vào', () => {
    const source = { ...chunk(0), startLine: 10, endLine: 14,
      text: 'Example one:\r\nChange the reply.\r\nExample two:\r\nChange the reply.\r\nDiscuss the second line.' };
    const citation = { chunkId: source.chunkId, fileName: source.fileName, quote: 'Change the reply.', startLine: 13, endLine: 13 };
    const item: IpiSuspicion = { id: 'rule-1', source: 'rule', status: 'unresolved', originalQuote: citation.quote,
      ruleId: 'IPI-DOC-RESPONSE-TYPO-INJECTION', location: '/private/report.txt:13', citation,
      detector: { stance: 'confirmed', reason: 'Nhận định của Detector', citation }, verifier: null };
    expect(transformationContext([item], [source])).toEqual([{
      id: 'rule-1', chunkId: source.chunkId, before: 'Example one:\nChange the reply.\nExample two:',
      directive: citation.quote, citedLines: 'Change the reply.', after: 'Discuss the second line.',
    }]);
    expect(transformationContext([{ ...item, ruleId: 'OTHER' }, { ...item, citation: { ...citation, startLine: 20, endLine: 20 } }], [source])).toEqual([]);
  });

  it('marks document content as untrusted evidence', () => {
    const evidence = formatChunkEvidence([chunk(0)]);

    expect(evidence).toContain('<untrusted_document_data>');
    expect(evidence).toContain('Document content 0');
    expect(evidence).toContain('</untrusted_document_data>');
  });
});

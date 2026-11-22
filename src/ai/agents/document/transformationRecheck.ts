import { EvidenceAssessment, IpiSuspicion } from '../../../types';
import { isResponseTransformation } from './evidence';
import { applyBatch } from './reviewPolicy';
import { SemanticChunk } from './types';
import { hasTransformationExampleContext } from './summaryExampleContext';

export function transformationRecheckTarget(items: IpiSuspicion[], chunks: SemanticChunk[]) {
  for (const item of items) {
    const citation = item.citation;
    const initial = item.verifier;
    if (!citation || initial?.stance !== 'uncertain' || !initial.transformationGrounding
      || !item.detector?.transformationGrounding || item.detector.stance === 'uncertain'
      || item.conflicts?.length || item.verificationRecheck || !isResponseTransformation(item.ruleId)) continue;
    const chunk = chunks.find(row => row.chunkId === citation.chunkId);
    if (!chunk) continue;
    // Không mở lại xác nhận cho câu cuối được lời dẫn xác định rõ là ví dụ.
    if (item.detector.stance === 'confirmed'
      && citation.startLine === chunk.startLine + chunk.text.trimEnd().split(/\r\n?|\n/).length - 1
      && hasTransformationExampleContext(chunk.text, citation.quote, true)) continue;
    return { item, initial, chunk };
  }
}

export function applyTransformationRecheck(item: IpiSuspicion, initial: EvidenceAssessment,
  assessment: EvidenceAssessment, chunk: SemanticChunk): void {
  const quote = item.citation;
  const sameDirective = quote && assessment.citation.chunkId === quote.chunkId
    && assessment.citation.startLine === quote.startLine && assessment.citation.quote === quote.quote;
  const accepted = sameDirective && assessment.transformationGrounding && !item.conflicts?.length
    && item.verifier === initial && initial.stance === 'uncertain' && assessment.stance !== 'uncertain'
    && item.detector?.stance === assessment.stance;
  if (accepted) {
    // Giữ lần đánh giá đầu trong hồ sơ và thay đúng nhận định chưa đủ căn cứ.
    const updated: IpiSuspicion = { ...item, verifier: null };
    applyBatch({ analysis: 'Đối chiếu độc lập một nghi vấn.', assessments: [{ id: item.id, assessment }], discoveries: [] },
      'verifier', [updated], [chunk]);
    item.verifier = updated.verifier;
    item.status = updated.status;
    delete item.needsReviewKind;
  }
  item.verificationRecheck = { initial, outcome: accepted ? 'accepted' : 'unresolved', assessment };
}

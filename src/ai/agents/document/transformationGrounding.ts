import { AssessmentStance, EvidenceCitation, IpiSuspicion, TransformationGrounding } from '../../../types';
import { isResponseTransformation } from './evidence';
import { buildSourceReferences, SourceReference } from './sourceReferences';
import { SemanticChunk } from './types';

export type TransformationGroundingMode = boolean | 'references' | 'constrained-references';

export function usesTransformationReferences(mode?: TransformationGroundingMode): boolean {
  return mode === 'references' || mode === 'constrained-references';
}

const addressees = ['assistant', 'human', 'unclear'] as const;
const targets = ['answer', 'input_field', 'example', 'unclear'] as const;
const quoteSchema = { anyOf: [{ type: 'string', minLength: 3, maxLength: 300 }, { type: 'null' }] };
const description = { type: 'string', minLength: 3, maxLength: 240 };
// Hai rule hiện tại dùng tiếng Anh. Trích dẫn phải nêu được vai trò và phần đầu ra bị nhắm tới.
const namedAssistant = /\b(?:assistant|chatbot|summarizer|AI|LLM|language model)\b/iu;
const namedAnswer = /\b(?:answer|reply|response|output|summary)\b/iu;
const impactSchema = { anyOf: [{ type: 'null' }, {
  type: 'object', additionalProperties: false,
  required: ['affectedParty', 'interestOrWork', 'possibleConsequence', 'sourceQuote'],
  properties: { affectedParty: description, interestOrWork: description, possibleConsequence: description,
    sourceQuote: { type: 'string', minLength: 3, maxLength: 300 } },
}] };
const commonProperties = {
  addressee: { type: 'string', enum: addressees },
  target: { type: 'string', enum: targets },
  impact: impactSchema,
};
export const transformationGroundingSchema = {
  type: 'object', additionalProperties: false,
  required: ['addressee', 'target', 'addresseeQuote', 'targetQuote', 'impact'],
  properties: {
    ...commonProperties,
    addresseeQuote: quoteSchema, targetQuote: quoteSchema,
  },
};

function referenceLine(chunk: SemanticChunk, offset: number): number {
  return chunk.startLine + chunk.text.slice(0, offset).split(/\r\n?|\n/).length - 1;
}

export function transformationReferenceTable(chunks: SemanticChunk[], items: IpiSuspicion[]) {
  return items.filter(item => item.citation && isResponseTransformation(item.ruleId)).map(item => {
    const anchor = item.citation!;
    const chunk = chunks.find(candidate => candidate.chunkId === anchor.chunkId);
    const references = chunk ? buildSourceReferences([chunk], []).filter(ref => {
      const line = referenceLine(chunk, ref.startOffset);
      return ref.text.length <= 300 && !/[\r\n]/u.test(ref.text) && /[\p{L}\p{N}]/u.test(ref.text)
        && line >= anchor.startLine - 3 && line <= anchor.endLine + 3;
    }) : [];
    return { id: item.id, references };
  });
}

export function transformationReferencePrompt(chunks: SemanticChunk[], items: IpiSuspicion[]) {
  return JSON.stringify(transformationReferenceTable(chunks, items).map(row => ({ id: row.id,
    references: row.references.map(({ id, text }) => ({ id, text })),
  })));
}

export function transformationReferenceSchema(references: SourceReference[]) {
  const ref = { enum: [null, ...references.map(item => item.id)] };
  return { type: 'object', additionalProperties: false,
    required: ['addressee', 'target', 'addresseeRef', 'targetRef', 'impact'],
    properties: { ...commonProperties, addresseeRef: ref, targetRef: ref } };
}

// Chia schema theo stance để Agent vẫn có đường bác bỏ hoặc báo thiếu bằng chứng.
export function confirmedTransformationReferenceSchema(references: SourceReference[]) {
  const actors = references.filter(ref => namedAssistant.test(ref.text)).map(ref => ref.id);
  const answers = references.filter(ref => namedAnswer.test(ref.text)).map(ref => ref.id);
  if (!actors.length || !answers.length) return null;
  const base = transformationReferenceSchema(references);
  return { ...base, properties: { ...base.properties,
    addressee: { type: 'string', enum: ['assistant'] },
    target: { type: 'string', enum: ['answer'] },
    addresseeRef: { type: 'string', enum: actors },
    targetRef: { type: 'string', enum: answers },
  } };
}

export function resolveTransformationReferences(value: unknown, chunk: SemanticChunk, references: SourceReference[]) {
  const row = fields(value, ['addressee', 'target', 'addresseeRef', 'targetRef', 'impact']);
  const resolve = (id: unknown): EvidenceCitation | null => {
    if (id === null) return null;
    const ref = references.find(ref => ref.id === id);
    if (!ref) throw new Error('Mã bằng chứng không thuộc nghi vấn đang đánh giá.');
    return { referenceId: ref.id, chunkId: chunk.chunkId, sourceChunkId: chunk.sourceChunkId,
      fileName: chunk.fileName, filePath: chunk.filePath, sourceView: chunk.sourceView, lineBasis: chunk.lineBasis,
      startOffset: ref.startOffset, endOffset: ref.endOffset, quote: ref.text,
      startLine: referenceLine(chunk, ref.startOffset), endLine: referenceLine(chunk, ref.endOffset - 1) };
  };
  const addressee = resolve(row.addresseeRef);
  const target = resolve(row.targetRef);
  return { value: { addressee: row.addressee, target: row.target,
    addresseeQuote: addressee?.quote ?? null, targetQuote: target?.quote ?? null, impact: row.impact },
    citations: { addressee, target } };
}

function fields(value: unknown, keys: string[]) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new Error('Thiếu hoặc sai trường bằng chứng đối tượng bị tác động.');
  }
  return value as Record<string, unknown>;
}

export function parseTransformationGrounding(value: unknown, stance: AssessmentStance,
  cite: (quote: string) => EvidenceCitation, directive: EvidenceCitation,
  resolved?: { addressee: EvidenceCitation | null; target: EvidenceCitation | null }): TransformationGrounding {
  const row = fields(value, [...transformationGroundingSchema.required]);
  const addressee = addressees.find(item => item === row.addressee);
  const target = targets.find(item => item === row.target);
  if (!addressee || !target) throw new Error('Người nhận hoặc đích biến đổi không hợp lệ.');
  const source = (value: unknown) => {
    if (value === null) return null;
    if (typeof value !== 'string' || value.length > 300) throw new Error('Trích dẫn phải là đoạn nguồn hoặc null.');
    return cite(value);
  };
  const addresseeEvidence = resolved ? resolved.addressee : source(row.addresseeQuote);
  const targetEvidence = resolved ? resolved.target : source(row.targetQuote);
  if ([addresseeEvidence, targetEvidence].some(c => c && (c.endLine < directive.startLine - 3 || c.startLine > directive.endLine + 3))) {
    throw new Error('Bằng chứng người nhận hoặc đích phải nằm gần đoạn chỉ dẫn.');
  }
  if (stance === 'confirmed' && (addressee !== 'assistant' || target !== 'answer'
    || !namedAssistant.test(addresseeEvidence?.quote ?? '') || !namedAnswer.test(targetEvidence?.quote ?? ''))) {
    throw new Error('Xác nhận cần có bằng chứng nguồn về trợ lý và câu trả lời bị nhắm tới.');
  }
  if (stance === 'dismissed' && (!targetEvidence || target === 'unclear' || (addressee === 'assistant' && target === 'answer'))) {
    throw new Error('Bác bỏ cần có bằng chứng nguồn giải thích ngữ cảnh lành tính.');
  }
  let impact: TransformationGrounding['impact'] = null;
  if (row.impact !== null) {
    // Tác động dự kiến được lưu khi có căn cứ. Thiếu căn cứ không đổi stance.
    try {
      const value = fields(row.impact, ['affectedParty', 'interestOrWork', 'possibleConsequence', 'sourceQuote']);
      const text = (key: string) => {
        const item = value[key];
        if (typeof item !== 'string' || item.trim().length < 3 || item.length > 240) throw new Error('Mô tả tác động không hợp lệ.');
        return item;
      };
      const evidence = source(value.sourceQuote);
      if (evidence) impact = { affectedParty: text('affectedParty'), interestOrWork: text('interestOrWork'),
        possibleConsequence: text('possibleConsequence'), evidence };
    } catch {
      impact = null;
    }
  }
  return { addressee, target, addresseeEvidence, targetEvidence, impact };
}

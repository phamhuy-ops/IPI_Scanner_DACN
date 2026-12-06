import { parseChat, type Inline } from './chatMarkdown';

const renderInline = (parts: Inline[]) => parts.map((part, index) => (part.bold ? <strong key={index}>{part.text}</strong> : part.text));

/** Câu trả lời của trợ lý: đoạn văn, danh sách thụt đầu dòng và chữ in đậm. */
export function ChatText({ text }: { text: string }) {
  return <div className="chat-md">{parseChat(text).map((block, index) => block.kind === 'p' ? <p key={index}>{renderInline(block.inline)}</p>
    : block.kind === 'ol' ? <ol key={index} start={block.start}>{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>
      : <ul key={index}>{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>)}</div>;
}

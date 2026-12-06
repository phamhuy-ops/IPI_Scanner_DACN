import type { AttachCard } from '../../store/useAgent';
import { Icon, ICONS } from './icons';

/** Thẻ đính kèm của tệp/thư mục; có `onRemove` thì hiện nút × (ô nhập), không có thì chỉ xem (khung chat). */
export function AttachCards({ cards, onRemove, label, removeLabel }: { cards: AttachCard[]; onRemove?: (key: string) => void; label: string; removeLabel?: (name: string) => string }) {
  return <ul className="shell-staged" aria-label={label}>
    {cards.map(card => <li key={card.key} className="shell-attach">
      {onRemove && <button type="button" className="shell-attach-x" onClick={() => onRemove(card.key)} aria-label={removeLabel?.(card.name)}><Icon d={ICONS.close} size={12} /></button>}
      <strong title={card.key}>{card.name}</strong>
      <span><em>{card.badge}</em>{card.sub && <small>{card.sub}</small>}</span>
    </li>)}
  </ul>;
}

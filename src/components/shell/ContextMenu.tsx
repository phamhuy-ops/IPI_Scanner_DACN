import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export interface MenuItem { id: string; label: string; icon?: ReactNode; danger?: boolean; disabled?: boolean; onSelect: () => void; keepOpen?: boolean }

/** Menu chuột phải nhỏ: mở tại con trỏ, đóng khi bấm ra ngoài, nhấn Esc, cuộn hoặc đổi kích thước cửa sổ; mũi tên lên/xuống để chọn. */
export function ContextMenu({ x, y, items, label, onClose }: { x: number; y: number; items: MenuItem[]; label: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y });
  // Giữ menu trong cửa sổ: nếu tràn mép phải/dưới thì dịch vào.
  useLayoutEffect(() => {
    const box = ref.current?.getBoundingClientRect();
    if (box) setPos({ x: Math.max(8, Math.min(x, window.innerWidth - box.width - 8)), y: Math.max(8, Math.min(y, window.innerHeight - box.height - 8)) });
    ref.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }, [x, y]);
  useEffect(() => {
    const away = (event: Event) => { if (!ref.current?.contains(event.target as Node)) onClose(); };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const buttons = [...(ref.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
      buttons[(at + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    };
    document.addEventListener('pointerdown', away, true); document.addEventListener('contextmenu', away, true); document.addEventListener('keydown', key);
    window.addEventListener('blur', onClose); window.addEventListener('resize', onClose); window.addEventListener('wheel', onClose, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', away, true); document.removeEventListener('contextmenu', away, true); document.removeEventListener('keydown', key);
      window.removeEventListener('blur', onClose); window.removeEventListener('resize', onClose); window.removeEventListener('wheel', onClose);
    };
  }, [onClose]);
  return <div ref={ref} className="shell-menu" role="menu" aria-label={label} style={{ left: pos.x, top: pos.y }}>
    {items.map(item => <button key={item.id} type="button" role="menuitem" disabled={item.disabled} className={item.danger ? 'danger' : ''}
      onClick={() => { item.onSelect(); if (!item.keepOpen) onClose(); }}>{item.icon}<span>{item.label}</span></button>)}
  </div>;
}

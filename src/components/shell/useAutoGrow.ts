import { useLayoutEffect, type RefObject } from 'react';

/** Ô nhập gọn một dòng khi trống, tự giãn theo nội dung đang nhập (tối đa `maxPx`, sau đó cuộn). */
export function useAutoGrow(ref: RefObject<HTMLTextAreaElement | null>, value: string, maxPx = 200) {
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${Math.min(box.scrollHeight, maxPx)}px`;
    box.style.overflowY = box.scrollHeight > maxPx ? 'auto' : 'hidden';
  }, [ref, value, maxPx]);
}

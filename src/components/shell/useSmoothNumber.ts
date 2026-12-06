import { useEffect, useRef, useState } from 'react';

/** Số chạy dần tới giá trị mới (thay vì nhảy bật), để thanh ngữ cảnh tăng đều theo tiến độ xử lý. */
export function useSmoothNumber(target: number, ms = 1400): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const begin = current.current;
    if (begin === target) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { current.current = target; setValue(target); return undefined; }
    const start = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      const k = Math.min(1, (time - start) / ms);
      current.current = begin + (target - begin) * (1 - (1 - k) ** 3);
      setValue(current.current);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);
  return value;
}

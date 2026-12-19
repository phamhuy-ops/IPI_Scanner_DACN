import { useEffect, useState } from 'react';

/** Gõ từng chữ, dừng, xóa rồi sang câu kế. Trình đọc màn hình chỉ đọc câu đầu (aria-label ở thẻ h1). */
export function Typewriter({ phrases }: { phrases: string[] }) {
  const [{ index, length, erasing }, setState] = useState({ index: 0, length: 0, erasing: false });
  const phrase = phrases[index % phrases.length];
  useEffect(() => {
    const full = !erasing && length >= phrase.length;
    const timer = setTimeout(() => setState(current => {
      if (full) return { ...current, erasing: true };
      if (erasing && length === 0) return { index: index + 1, length: 0, erasing: false };
      return { ...current, length: length + (erasing ? -1 : 1) };
    }), full ? 5000 : erasing ? 35 : 75);
    return () => clearTimeout(timer);
  }, [index, length, erasing, phrase]);
  return <span className="shell-typing" aria-hidden="true">{phrase.slice(0, length)}</span>;
}

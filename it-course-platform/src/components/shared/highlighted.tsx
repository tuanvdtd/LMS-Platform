import { highlight } from '@/lib/search-highlight';

// Tô phần khớp với từ khoá đang tìm.
export function Highlighted({ text, q }: { text: string; q: string }) {
  return highlight(text, q).map((p, i) =>
    p.hit ? (
      <mark key={i} className="bg-transparent text-primary">
        {p.text}
      </mark>
    ) : (
      <span key={i}>{p.text}</span>
    ),
  );
}

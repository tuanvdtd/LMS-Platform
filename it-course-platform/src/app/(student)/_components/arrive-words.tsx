import type { CSSProperties } from 'react';

// Thứ tự xuất hiện trong khối và độ trễ thêm (ms).
export const order = (i: number, after?: number) => ({ '--i': i, ...(after && { '--arrive-after': `${after}ms` }) }) as CSSProperties;

export function Words({ children }: { children: string }) {
  return children.split(' ').flatMap((word, i) => [
    i > 0 && ' ',
    <span key={i} className="arrive-word inline-block" style={order(i)}>
      {word}
    </span>,
  ]);
}

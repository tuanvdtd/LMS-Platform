// File thuần, không import alias → test bằng node:test.

// Gộp dấu giống chỉ mục ở back-end để gõ "hoc" vẫn tô được "Học".
export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');

export type Piece = { text: string; hit: boolean };

// Tô phần đầu của từ khớp với một từ đã gõ, đúng cách ô tìm khớp theo tiền tố. Kết quả ra nhờ từ đồng nghĩa
// hay sửa lỗi chính tả thì không có chữ trùng để tô.
export function highlight(text: string, q: string): Piece[] {
  const terms = fold(q).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);
  const out: Piece[] = [];
  let at = 0;
  for (const m of text.matchAll(/[\p{L}\p{M}\p{N}+#]+/gu)) {
    const word = m[0];
    const f = fold(word);
    const len = Math.max(0, ...terms.filter((t) => f.startsWith(t)).map((t) => t.length));
    if (!len) continue;
    // Đếm theo ký tự đã gộp dấu; dấu rời (chữ dạng tổ hợp) đi liền sau thì tô kèm chữ của nó.
    let cut = 0;
    let n = 0;
    for (const ch of word) {
      const l = fold(ch).length;
      if (n >= len && l > 0) break;
      n += l;
      cut += ch.length;
    }
    if (m.index > at) out.push({ text: text.slice(at, m.index), hit: false });
    out.push({ text: word.slice(0, cut), hit: true });
    at = m.index + cut;
  }
  if (at < text.length) out.push({ text: text.slice(at), hit: false });
  return out;
}

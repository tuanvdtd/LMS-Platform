export type TextBlock = { type: 'p'; text: string } | { type: 'ul'; items: string[] };

const BULLET = /^\s*[•*-]\s+/;

// Mô tả khoá là chữ thuần, giảng viên gõ gạch đầu dòng bằng "•" hoặc "-" → tách thành đoạn và danh sách.
export function textBlocks(text: string): TextBlock[] {
  const out: TextBlock[] = [];
  for (const para of text.split(/\n\s*\n/)) {
    let lines: string[] = [];
    let list: string[] | null = null;
    const flush = () => {
      if (lines.length) out.push({ type: 'p', text: lines.join('\n') });
      lines = [];
    };
    for (const line of para.split('\n')) {
      if (BULLET.test(line)) {
        flush();
        if (!list) out.push({ type: 'ul', items: (list = []) });
        list.push(line.replace(BULLET, '').trim());
      } else if (line.trim()) {
        list = null;
        lines.push(line.trim());
      }
    }
    flush();
  }
  return out;
}

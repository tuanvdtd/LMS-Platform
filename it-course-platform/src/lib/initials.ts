// Chữ cái đầu của hai từ cuối: họ Việt trùng nhau nhiều, tên đệm + tên mới phân biệt được người.
export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .map((w) => w.match(/\p{L}/u)?.[0] ?? '')
    .filter(Boolean)
    .slice(-2)
    .join('')
    .toUpperCase() || '?';

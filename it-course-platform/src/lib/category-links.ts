// URL: /courses/<cấp 1>/<cấp 2>, /topic/<slug>. Chi tiết khoá ở /course/<slug>.
export function categoryHref(l1: string, l2?: string): string {
  return l2 ? `/courses/${l1}/${l2}` : `/courses/${l1}`;
}

export function topicHref(slug: string): string {
  return `/topic/${slug}`;
}

const SHORT_NAME: Record<string, string> = {
  'Tối ưu hóa tăng cường truy xuất (RAG)': 'RAG',
  'Microsoft Playwright': 'Playwright',
  'Google Flutter': 'Flutter',
  'React JS': 'React',
  'Node.Js': 'Node.js',
};

// "C# (ngôn ngữ lập trình)" → "C#". Ô chọn chủ đề vẫn dùng tên đầy đủ để phân biệt các tên gần giống nhau.
export const topicShortName = (name: string) => SHORT_NAME[name] ?? name.replace(/\s*\([^()]*\)$/, '');

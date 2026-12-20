import type { CategoryNode, SubcategoryNode, TopicLink } from '@/types';

// URL: /courses/<cấp 1>/<cấp 2>, /topic/<slug>. Chi tiết khoá ở /course/<slug>.
export function categoryHref(l1: string, l2?: string): string {
  return l2 ? `/courses/${l1}/${l2}` : `/courses/${l1}`;
}

export function topicHref(slug: string): string {
  return `/topic/${slug}`;
}

// Một topic có thể nằm ở nhiều danh mục con.
export const uniqueTopics = (subs: SubcategoryNode[]): TopicLink[] => [
  ...new Map(subs.flatMap((s) => s.topics).map((t) => [t.id, t])).values(),
];

// Các danh mục con chứa chủ đề, nơi xếp chủ đề lên cao nhất đứng đầu: Python ra "Ngôn ngữ lập trình" trước "Học máy".
export const homesOfTopic = (tree: CategoryNode[], slug: string) =>
  tree
    .flatMap((l1) => l1.children.map((l2) => ({ l1, l2, at: l2.topics.findIndex((t) => t.slug === slug) })))
    .filter((h) => h.at >= 0)
    .sort((a, b) => a.at - b.at);

const SHORT_NAME: Record<string, string> = {
  'Tối ưu hóa tăng cường truy xuất (RAG)': 'RAG',
  'Microsoft Playwright': 'Playwright',
  'Google Flutter': 'Flutter',
  'React JS': 'React',
  'Node.Js': 'Node.js',
  'Phát triển ứng dụng cho iOS': 'Phát triển iOS',
  'Nguyên tắc cơ bản về phát triển trò chơi': 'Phát triển trò chơi',
  'Phỏng vấn thiết kế hệ thống': 'Thiết kế hệ thống',
  'Nền tảng căn bản về mạng CNTT': 'Mạng máy tính',
  'Kiểm tra tự động hóa': 'Kiểm thử tự động',
  'Thiết kế giao diện người dùng': 'Thiết kế giao diện',
};

// "C# (ngôn ngữ lập trình)" → "C#". Ô chọn chủ đề vẫn dùng tên đầy đủ để phân biệt các tên gần giống nhau.
export const topicShortName = (name: string) => SHORT_NAME[name] ?? name.replace(/\s*\([^()]*\)$/, '');

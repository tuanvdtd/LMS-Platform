import type { CourseCard } from '@/types/catalog';

// Khớp API back-end/src/posts.
export type PostStatus = 'draft' | 'published' | 'removed';

// id null: bài của tài khoản quản trị, đứng tên "Aolumi", không có trang cá nhân.
export interface PostAuthor {
  id: string | null;
  name: string;
  image: string | null;
  badge: AuthorBadge;
}

// premium: giảng viên cao cấp (đã duyệt hồ sơ + xác minh danh tính).
export type AuthorBadge = 'admin' | 'premium' | 'instructor';

export interface PostCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  readingMinutes: number;
  publishedAt: string;
  likeCount: number;
  commentCount: number;
  topics: { slug: string; name: string }[];
  author: PostAuthor;
}

export interface PostDetail extends PostCard {
  bodyHtml: string; // CHƯA lọc: chỉ hiển thị qua renderPostHtml (lib/post-html.ts)
  updatedAt: string;
  author: PostAuthor & { headline: string | null; bio: string | null };
  relatedCourse: CourseCard | null;
  fromAuthor: PostCard[]; // tối đa 3 bài khác của cùng tác giả
  more: PostCard[]; // tối đa 4 bài cùng chủ đề, không lặp bài ở fromAuthor
}

export interface PostList {
  items: PostCard[];
  total: number;
  page: number;
  limit: number;
  topic: { slug: string; name: string } | null;
}

export type PostSort = 'latest' | 'popular';

export interface PostHighlights {
  days: number;
  popular: { slug: string; title: string; likeCount: number; commentCount: number }[];
  authors: { id: string; name: string; image: string | null; badge: AuthorBadge; headline: string | null; postCount: number; likeCount: number }[];
}

export interface PostTopicCount {
  slug: string;
  name: string;
  count: number;
}

export interface MyPostRow {
  id: string;
  title: string;
  slug: string | null;
  status: PostStatus;
  updatedAt: string;
  publishedAt: string | null;
  removedReason: string | null;
  likeCount: number;
  commentCount: number;
}

// Dòng ở danh sách "Bài viết của tôi": excerpt là tóm tắt tác giả nhập, trống thì đoạn đầu bài.
export interface MyPostListItem extends MyPostRow {
  coverUrl: string | null;
  readingMinutes: number;
  excerpt: string | null;
  topics: string[];
}

export interface MyPostPage {
  items: MyPostListItem[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<PostStatus, number>;
}

export interface MyPost extends MyPostRow {
  excerpt: string | null;
  coverUrl: string | null;
  bodyHtml: string;
  relatedCourseId: string | null;
  topics: { id: string; slug: string; name: string }[];
}

export interface SavePostPayload {
  title?: string;
  excerpt?: string | null;
  coverUrl?: string | null;
  bodyHtml?: string;
  topicIds?: string[];
  relatedCourseId?: string | null;
}

export interface PostUploadTicket {
  key: string;
  uploadUrl: string;
  headers: Record<string, string>;
  publicUrl: string;
}

// Bình luận blog. id null: tài khoản quản trị, đứng tên "Aolumi".
export interface CommentAuthor {
  id: string | null;
  name: string;
  image: string | null;
  badge: AuthorBadge | null; // null: học viên
}

export interface PostComment {
  id: string;
  body: string;
  createdAt: string;
  parentId: string | null;
  author: CommentAuthor;
  // Trả lời một trả lời khác → "@Tên". commentId null: bình luận đó đã bị xoá.
  replyTo: { id: string | null; name: string; commentId: string | null } | null;
}

export interface PostCommentThread extends PostComment {
  replyCount: number;
  replies: PostComment[];
}

export interface PostCommentPage {
  items: PostCommentThread[];
  commentCount: number;
  nextCursor: string | null;
}

export interface LikeState {
  liked: boolean;
  likeCount: number;
}

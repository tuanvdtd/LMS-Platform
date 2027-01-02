'use server';

import { revalidatePath } from 'next/cache';

// Trang bài và danh sách bài cache 60 giây: làm mới để số bình luận đúng ngay.
export async function refreshPost(slug: string) {
  revalidatePath(`/blog/${encodeURIComponent(slug)}`);
  revalidatePath('/blog');
}

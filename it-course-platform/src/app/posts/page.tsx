'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { myPostsHref } from '@/lib/instructor-role';

// Email và thông báo gỡ bài cũ còn trỏ về /posts: chuyển sang danh sách bài trong khung của vai trò.
export default function PostsRedirect() {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  useEffect(() => {
    if (!isPending) router.replace(myPostsHref(data?.user));
  }, [isPending, data, router]);
  return null;
}

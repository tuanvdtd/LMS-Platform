'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { create } from 'zustand';
import { AddedToCartDialog } from '@/components/shared/added-to-cart-dialog';
import { addedSuggestions } from '@/lib/added-suggestions';
import { getCourseDetail } from '@/lib/api/catalog-client';
import type { CourseCard } from '@/types/catalog';

const useAdded = create<{ open: boolean; course: CourseCard | null; suggestions: CourseCard[] }>()(() => ({
  open: false,
  course: null,
  suggestions: [],
}));

export async function openAddedToCart(course: CourseCard, userId?: string) {
  const alsoEnrolled = await getCourseDetail(course.slug).then((d) => d.alsoEnrolled, () => []);
  useAdded.setState({ open: true, course, suggestions: await addedSuggestions(course.id, alsoEnrolled, userId) });
}

// Một hộp thoại cho cả trang: nút thêm giỏ có thể nằm trong khung xem nhanh, thứ bị gỡ khỏi trang khi hộp thoại mở.
export function AddedToCartHost() {
  const { open, course, suggestions } = useAdded();
  const pathname = usePathname();
  // Nằm ở layout nên không tự mất khi chuyển trang (kể cả bằng nút Back).
  useEffect(() => useAdded.setState({ open: false }), [pathname]);
  if (!course) return null;
  return (
    <AddedToCartDialog
      course={course}
      price={course.priceAmount}
      suggestions={suggestions}
      cartHref="/cart"
      open={open}
      onOpenChange={(next) => useAdded.setState({ open: next })}
      // Nút vừa bấm đã đổi thành link "Đến giỏ hàng" nên hộp thoại không tự trả focus về được.
      finalFocus={() => document.querySelector<HTMLElement>(`[data-course-action="${course.id}"]`) ?? true}
    />
  );
}

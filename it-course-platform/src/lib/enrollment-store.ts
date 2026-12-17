import { create } from 'zustand';
import { getMyEnrollments } from '@/lib/api/checkout';
import type { MyEnrollment } from '@/types/checkout';

interface EnrollmentState {
  enrollments: MyEnrollment[] | null;
  load: () => Promise<void>;
  reset: () => void;
}

// Trang danh mục được cache chung cho mọi người nên thẻ khoá phải hỏi riêng xem người đang xem đã ghi danh chưa.
export const useEnrollmentStore = create<EnrollmentState>()((set) => {
  let inflight: Promise<void> | null = null;
  return {
    enrollments: null,
    // Nhiều thẻ khoá mount cùng lúc → dùng chung một request.
    load() {
      if (inflight) return inflight;
      const p: Promise<void> = getMyEnrollments()
        .then((enrollments) => { if (inflight === p) set({ enrollments }); })
        .finally(() => { if (inflight === p) inflight = null; });
      inflight = p;
      return p;
    },
    reset() {
      inflight = null;
      set({ enrollments: null });
    },
  };
});

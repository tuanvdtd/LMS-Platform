// Hợp đồng API thanh toán.
import type { CourseCard } from './catalog';
import type { RefundReason, RefundRequestStatus } from './refund';

export interface CartCourse { id: string; slug: string; title: string; thumbnailUrl: string | null; instructorName: string }
export interface CartItem { course: CartCourse; listPrice: number; finalPrice: number; couponApplied: boolean }
export interface Cart { items: CartItem[]; summary: { subtotal: number; discount: number; total: number }; couponError?: string }
export type CartSuggestion = CourseCard & { withTitle: string }; // withTitle: khoá trong giỏ mà gợi ý này đi cùng

// BE tính summary bằng tổng giá các dòng → bỏ một dòng thì tự tính lại được, khỏi gọi /cart.
export function withoutCourse(cart: Cart, courseId: string): Cart {
  const items = cart.items.filter((i) => i.course.id !== courseId);
  const subtotal = items.reduce((s, i) => s + i.listPrice, 0);
  const total = items.reduce((s, i) => s + i.finalPrice, 0);
  return { ...cart, items, summary: { subtotal, discount: subtotal - total, total } };
}

export interface CourseBuyStatus { inCart: boolean; enrolled: boolean; isOwner: boolean }
export interface CouponPreview { type: 'fixed_price' | 'free'; priceAmount: number | null }

export interface MyOrder {
  id: string;
  status: 'paid' | 'partially_refunded' | 'refunded';
  paidAt: string;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  provider: 'stripe' | 'vnpay';
  items: {
    id: string;
    listPriceAmount: number;
    unitPriceAmount: number;
    refundedAt: string | null;
    coupon: { code: string } | null;
    course: { id: string; slug: string; title: string; thumbnailUrl: string | null };
    refundRequest: { status: RefundRequestStatus; reason: RefundReason; rejectReason: string | null; createdAt: string } | null;
    // null = không còn gửi yêu cầu hoàn tiền được
    refundDeadline: string | null;
  }[];
}

export interface SessionOrder {
  id: string;
  status: 'pending' | 'paid' | 'failed';
  paidAt: string | null;
  provider: 'stripe' | 'vnpay';
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  items: { unitPriceAmount: number; listPriceAmount: number; course: { slug: string; title: string; thumbnailUrl: string | null; instructor: { name: string } } }[];
}

export interface MyEnrollment {
  createdAt: string;
  progressPct: string;
  lastAccessedAt: string | null;
  completedAt: string | null;
  itemsDone: number;
  itemsTotal: number;
  nextItemTitle: string | null; // bài sẽ mở khi bấm học tiếp; null = đã xong hết
  certificateSerial: string | null; // chứng chỉ còn hiệu lực
  course: { id: string; slug: string; title: string; thumbnailUrl: string | null; priceAmount: number; instructor: { name: string } };
}

export interface Coupon {
  id: string;
  code: string;
  type: 'fixed_price' | 'free';
  priceAmount: number | null;
  startsAt: string;
  endsAt: string;
  maxRedemptions: number | null;
  redeemedCount: number;
  disabledAt: string | null;
  createdAt: string;
}
export const isCouponLive = (c: Coupon, now = Date.now()) =>
  !c.disabledAt && Date.parse(c.endsAt) > now && !(c.maxRedemptions && c.redeemedCount >= c.maxRedemptions);
export interface CouponList { courseSlug: string; coursePriceAmount: number; monthlyLimit: number; monthlyLeft: number; items: Coupon[] }
export interface CreateCouponPayload {
  code: string;
  type: 'fixed_price' | 'free';
  priceAmount?: number;
  startsAt: string;
  endsAt: string;
  maxRedemptions?: number;
}

export const COUPON_TYPE_LABEL = { fixed_price: 'Giá cố định', free: 'Miễn phí' } as const;

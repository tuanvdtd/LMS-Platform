export const STATIONS = [
  { id: 'soan', title: 'Soạn chương', note: 'Video, quiz, bài code' },
  { id: 'duyet', title: 'Gửi duyệt', note: 'Kiểm duyệt theo chuyên môn' },
  { id: 'mua', title: 'Học viên mua', note: 'Thanh toán qua Stripe' },
  { id: 'cham', title: 'Máy chấm bài', note: 'Accepted · 5/5 test' },
  { id: 'tien', title: 'Tiền về bạn', note: 'Chốt kỳ cuối tháng' },
] as const;

// Khoá thật trên catalog làm đơn hàng ví dụ; không tải được thì dùng khoá giả định không ảnh.
export const SHOWCASE_SLUG = 'react-tu-co-ban-den-thuc-chien-voi-hooks-nbvwnh';
export type ShowcaseCourse = { title: string; slug: string; thumbnailUrl: string; price: number; instructor: string };
export const FALLBACK_COURSE: ShowcaseCourse = { title: 'Khoá học của bạn', slug: '', thumbnailUrl: '', price: 499_000, instructor: '' };
export const ORDER_CODE = '#…7F2A';

export const couponPrice = (price: number) => Math.round((price * 0.6) / 1000) * 1000;

// Cùng luật với splitRevenue ở back-end: giảng viên làm tròn xuống, phần lẻ về nền tảng.
export function splitOf(price: number, pct: number) {
  const you = Math.floor((price * pct) / 100);
  return { you, platform: price - you };
}

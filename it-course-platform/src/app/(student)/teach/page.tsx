import type { Metadata } from 'next';
import { ChevronDown } from 'lucide-react';
import { getCourse } from '@/lib/api/catalog';
import { getRevenueTerms } from '@/lib/api/teach';
import { formatVnd, type RevenueTerms } from '@/types/revenue';
import { MotionProvider } from '../_components/guest-motion';
import { TeachClose } from './_components/teach-close';
import { FALLBACK_COURSE, SHOWCASE_SLUG, type ShowcaseCourse } from './_components/teach-data';
import { TeachHero } from './_components/teach-hero';
import { TeachStations } from './_components/teach-stations';

export const metadata: Metadata = {
  title: 'Trở thành giảng viên | Aolumi',
  description: 'Chia sẻ kiến thức IT của bạn trên Aolumi: video bài giảng, quiz và bài code chấm tự động, kiểm duyệt, thanh toán và chi trả.',
};

function faq(terms: RevenueTerms | null): [string, string][] {
  return [
    ['Dạy trên Aolumi có mất phí không?', 'Không. Bật vai trò giảng viên, soạn khoá và xuất bản khoá miễn phí đều không mất phí.'],
    [
      'Khi nào tôi cần lên giảng viên cao cấp?',
      'Khi bạn muốn đặt giá cho khoá. Bạn gửi hồ sơ chuyên môn, xác minh danh tính bằng giấy tờ qua Didit và khai tài khoản ngân hàng nhận tiền. Hồ sơ được duyệt thì đặt giá được.',
    ],
    [
      'Doanh thu được chia thế nào?',
      terms
        ? `Bạn nhận ${terms.sharePct}% số tiền học viên thực trả cho mỗi khoá trong đơn, tính sau mã giảm giá và làm tròn xuống đến đồng.`
        : 'Theo tỷ lệ chia hiện hành của nền tảng, tính trên số tiền học viên thực trả sau mã giảm giá.',
    ],
    [
      'Khi nào tôi nhận được tiền?',
      `Hệ thống chốt kỳ lúc 00:00 ngày 1 hằng tháng (giờ Việt Nam). Số dư${terms ? ` từ ${formatVnd(terms.payoutMinVnd)}` : ' đủ ngưỡng'} được chuyển khoản vào tài khoản bạn đã khai; dưới mức đó cộng dồn sang kỳ sau.`,
    ],
    ['Khoá bị từ chối thì sao?', 'Bạn nhận lý do cụ thể từ người duyệt, sửa khoá rồi gửi duyệt lại.'],
  ];
}

// Lỗi API không được làm hỏng trang giới thiệu: thiếu số liệu thì các khối tự rút về câu chữ chung.
async function loadData(): Promise<{ terms: RevenueTerms | null; course: ShowcaseCourse }> {
  const [terms, detail] = await Promise.all([getRevenueTerms().catch(() => null), getCourse(SHOWCASE_SLUG).catch(() => null)]);
  const course =
    detail && detail.priceAmount > 0
      ? { title: detail.title, slug: detail.slug, thumbnailUrl: detail.thumbnailUrl ?? '', price: detail.priceAmount, instructor: detail.instructor?.name ?? '' }
      : FALLBACK_COURSE;
  return { terms, course };
}

const today = () => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());

export default async function TeachPage() {
  const { terms, course } = await loadData();
  return (
    <MotionProvider>
      <TeachHero courseTitle={course.title} />
      <TeachStations terms={terms} course={course} />
      <section aria-labelledby="teach-faq" className="border-t bg-background">
        <div className="mx-auto grid max-w-screen-xl grid-cols-1 gap-8 px-4 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:py-24">
          <h2 id="teach-faq" className="text-3xl font-extrabold tracking-tight text-balance">
            Câu hỏi thường gặp
          </h2>
          <div className="divide-y border-y">
            {faq(terms).map(([q, a], i) => (
              <details
                key={q}
                open={i === 0}
                className="group [interpolate-size:allow-keywords] [&::details-content]:[block-size:0] [&::details-content]:overflow-clip [&::details-content]:[transition:block-size_0.35s_cubic-bezier(0.16,1,0.3,1),content-visibility_0.35s_allow-discrete] motion-reduce:[&::details-content]:[transition:none] open:[&::details-content]:[block-size:auto]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown className="size-4 shrink-0 transition-transform duration-300 group-open:rotate-180" aria-hidden />
                </summary>
                <p className="max-w-[70ch] pb-4 text-sm/relaxed text-pretty text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <TeachClose today={today()} />
    </MotionProvider>
  );
}

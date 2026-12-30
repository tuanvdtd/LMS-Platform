import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { ratingPos } from '@/lib/skills';
import { cn } from '@/lib/utils';
import { Arrive } from './arrive';
import { Words, order } from './arrive-words';
import { MegaphoneLumi } from './megaphone-lumi';
import { SoftmaxDemo } from './softmax-demo';

const h2 = 'guest-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.1] tracking-[-0.03em]';
const lead = 'text-lg/relaxed text-pretty text-secondary-foreground';
const darkButton = cn(
  buttonVariants({ size: 'lg' }),
  'h-12 bg-foreground px-6 text-base font-bold text-background shadow-none hover:bg-foreground/85 hover:shadow-none',
);

const SKILLS = [
  { name: 'HTML', rating: 1620, tone: 'bg-poster-deep', note: 'Vững, không cần học lại' },
  { name: 'JavaScript', rating: 1450, tone: 'bg-poster-blue', note: 'Trung bình, đủ để học React' },
];
const REACT_RATING = 1240;

function Elo({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('text-[clamp(2rem,4.4vw,4rem)] font-extrabold tracking-[-0.03em] tabular-nums', className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="arrive-count" style={{ '--count': value } as CSSProperties} />
      <span className="ml-1.5 text-[0.4em] font-bold tracking-normal">Elo</span>
    </span>
  );
}

export function SkillGapSection({ course }: { course: { title: string; slug: string } | null }) {
  return (
    <section aria-labelledby="guest-skills" className="pt-[clamp(4rem,8vw,7.5rem)]">
      <Arrive className="guest-gutter flex flex-wrap items-end justify-between gap-x-16 gap-y-4">
        <h2 id="guest-skills" className={cn(h2, 'max-w-[15em] flex-[1_1_30rem] max-sm:basis-full')}>
          <Words>Khoá học được gợi ý đúng vào chỗ bạn còn thiếu</Words>
        </h2>
        <p className={cn(lead, 'arrive-soft flex-[0_1_26.25rem]')} style={order(0, 350)}>
          Mỗi bài đánh giá cho một topic một con số. Aolumi đọc các con số đó để chọn khoá tiếp theo và nói rõ lý do.
        </p>
      </Arrive>
      <Arrive as="ul" className="mt-11 grid gap-0.5 overflow-x-clip">
        {SKILLS.map((s, i) => (
          <li key={s.name} className="flex min-[1000px]:h-31 min-[1000px]:items-stretch max-[999px]:flex-col">
            <div className={cn('arrive-bar guest-bar h-21 text-white min-[1000px]:h-full', s.tone)} style={{ ...order(i), width: `${ratingPos(s.rating)}%` }}>
              <span className="text-[clamp(1.1875rem,2vw,1.75rem)] font-bold">{s.name}</span>
              <Elo value={s.rating} />
            </div>
            <p className="arrive-side flex flex-1 items-center px-5 font-semibold max-[999px]:pt-3 max-[999px]:pb-5" style={order(i, 700)}>
              {s.note}
            </p>
          </li>
        ))}
        <li className="flex bg-poster-peach text-poster-ink min-[1000px]:h-49 max-[999px]:flex-col">
          <div style={{ ...order(2), width: `${ratingPos(REACT_RATING)}%` }} className="arrive-bar guest-bar h-21 gap-1 bg-poster-orange pr-[clamp(0.375rem,1.4vw,1.25rem)] min-[1000px]:h-full">
            <span className="text-[clamp(1.125rem,2vw,1.75rem)] font-bold">React</span>
            <Elo value={REACT_RATING} className="text-[clamp(1.5rem,4.4vw,4rem)]" />
          </div>
          <div className="flex flex-1 flex-wrap content-center items-center justify-between gap-x-8 gap-y-3.5 px-5 max-[999px]:pt-3 max-[999px]:pb-5 min-[1000px]:pr-(--guest-gutter) min-[1000px]:pl-8">
            <p style={order(2, 700)} className="arrive-side flex-[1_1_20rem] text-[1.0625rem]/normal max-sm:basis-full">
              Học tiếp, vì bạn đạt {REACT_RATING} Elo ở React
              {course && <strong className="block text-[clamp(1.25rem,1.9vw,1.6875rem)] leading-[1.3] tracking-[-0.01em]">{course.title}</strong>}
            </p>
            <Link
              href={course ? `/course/${course.slug}` : '/courses'}
              style={order(2, 1000)}
              className={cn(buttonVariants({ size: 'lg' }), 'arrive-pop h-12 bg-poster-ink text-base font-bold text-white shadow-none hover:bg-poster-deep hover:shadow-none')}
            >
              {course ? 'Xem khoá này' : 'Xem khoá học'}
            </Link>
          </div>
        </li>
      </Arrive>
      <p className="guest-gutter mt-3.5 text-[0.9375rem] text-secondary-foreground">Số liệu minh hoạ cho một hồ sơ kỹ năng.</p>
    </section>
  );
}

const PARTS: { title: string; body: string; tone: string; height: string; art: React.ReactNode }[] = [
  {
    title: 'Video',
    body: 'Vừa xem vừa ghi chú ngay trên video.',
    tone: 'bg-poster-blue text-white',
    height: 'min-[1000px]:h-90',
    art: (
      <svg width="96" height="96" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r="46" className="fill-white" />
        <path d="M38 28l32 20-32 20z" className="fill-poster-blue" />
      </svg>
    ),
  },
  {
    title: 'Giáo trình',
    body: 'File PDF mở ngay trên web, lật từng trang như sách giấy.',
    tone: 'bg-poster-orange text-poster-ink',
    height: 'min-[1000px]:h-105',
    art: (
      <svg width="132" height="96" viewBox="0 0 132 96">
        <path d="M66 18C52 6 26 4 6 8v76c20-4 46-2 60 10z" className="fill-white" />
        <path d="M66 18C80 6 106 4 126 8v76c-20-4-46-2-60 10z" className="fill-poster-peach" />
        <path d="M66 94C62 60 78 26 108 2c4 24-6 60-42 92z" className="fill-poster-ink" />
        <path d="M18 26c12-1 24 0 36 5M18 42c12-1 24 0 36 5M18 58c12-1 24 0 36 5" className="stroke-poster-orange" strokeWidth="5" fill="none" />
      </svg>
    ),
  },
  {
    title: 'Bài kiểm tra',
    body: 'Chấm ngay sau khi nộp, biết câu nào đúng câu nào sai.',
    tone: 'bg-poster-deep text-white',
    height: 'min-[1000px]:h-96',
    art: (
      <svg width="150" height="96" viewBox="0 0 150 96">
        <g fill="none" className="stroke-white" strokeWidth="4">
          <rect x="2" y="2" width="146" height="24" />
          <rect x="2" y="70" width="146" height="24" />
        </g>
        <rect x="0" y="34" width="150" height="28" className="fill-poster-orange" />
        <path d="M124 47l6 6 11-12" className="stroke-poster-ink" strokeWidth="5" fill="none" />
      </svg>
    ),
  },
  {
    title: 'Bài code',
    body: 'Chạy bằng bộ test của giảng viên, có kết quả từng test sau vài giây.',
    tone: 'bg-poster-ink text-white',
    height: 'min-[1000px]:h-115',
    art: (
      <svg width="150" height="96" viewBox="0 0 150 96">
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={(i % 4) * 39} y={i < 4 ? 0 : 52} width="33" height="44" className={i === 6 ? 'fill-poster-orange' : 'fill-white'} />
        ))}
      </svg>
    ),
  },
  {
    title: 'Chứng chỉ',
    body: 'Cấp khi học xong mọi bài, có mã QR để người khác xác thực.',
    tone: 'bg-poster-mist text-poster-ink',
    height: 'min-[1000px]:h-100',
    art: (
      <svg width="100" height="100" viewBox="0 0 21 21" shapeRendering="crispEdges">
        <path
          className="fill-poster-ink"
          d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0zM8 0h2v1H8zM11 1h2v2h-2zM8 3h1v2H8zM10 5h3v1h-3zM8 7h2v2H8zM11 8h3v1h-3zM0 8h2v2H0zM3 9h3v1H3zM5 11h2v2H5zM15 8h2v1h-2zM18 9h3v2h-3zM8 11h3v2H8zM12 10h2v3h-2zM15 11h2v2h-2zM8 14h1v3H8zM10 15h3v1h-3zM11 17h2v2h-2zM8 19h2v2H8zM14 14h2v2h-2zM17 13h1v3h-1zM19 13h2v2h-2zM14 17h3v1h-3zM18 17h3v2h-3zM14 19h2v2h-2zM17 20h3v1h-3z"
        />
        <path className="fill-poster-mist" d="M1 1h5v5H1zM15 1h5v5h-5zM1 15h5v5H1z" />
        <path className="fill-poster-ink" d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2z" />
      </svg>
    ),
  },
];

export function PartsSection() {
  return (
    <section aria-labelledby="guest-parts" className="overflow-clip pt-[clamp(4rem,8vw,7.5rem)]">
      <Arrive className="guest-gutter flex flex-wrap items-end justify-between gap-x-16 gap-y-3.5 pb-[clamp(1.75rem,3vw,2.75rem)]">
        <h2 id="guest-parts" className={cn(h2, 'flex-[1_1_32.5rem] text-[clamp(2rem,4.6vw,4.5rem)] leading-[1.08] tracking-[-0.035em] max-sm:basis-full')}>
          <Words>Mở ra không chỉ có video</Words>
        </h2>
        <p className={cn(lead, 'arrive-soft flex-[0_1_25rem]')} style={order(0, 350)}>
          Tuỳ khoá, bạn sẽ gặp những phần dưới đây. Mọi khoá đều được kiểm duyệt trước khi đến với học viên.
        </p>
      </Arrive>
      <Arrive as="ul" className="grid items-end overflow-y-clip min-[1000px]:grid-cols-5">
        {PARTS.map((p, i) => (
          <li
            key={p.title}
            style={order(i)}
            className={cn(
              'arrive-column grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1.5 px-5 py-5.5 min-[1000px]:flex min-[1000px]:flex-col min-[1000px]:items-start min-[1000px]:justify-between min-[1000px]:px-[clamp(1.25rem,1.8vw,1.75rem)] min-[1000px]:pt-6.5 min-[1000px]:pb-7.5',
              p.tone,
              p.height,
            )}
          >
            <h3 className="guest-display text-[clamp(1.75rem,2.5vw,2.5rem)] leading-[1.08] tracking-[-0.03em]">{p.title}</h3>
            <div aria-hidden style={order(i, 550)} className="arrive-pop max-[999px]:col-start-2 max-[999px]:row-span-2 max-[999px]:row-start-1 max-[999px]:[&_svg]:h-auto max-[999px]:[&_svg]:w-21">
              {p.art}
            </div>
            <p className="text-[1.0625rem]/normal text-pretty">{p.body}</p>
          </li>
        ))}
      </Arrive>
    </section>
  );
}

export function CodeSection() {
  return (
    <section aria-labelledby="guest-code" className="bg-ink text-ink-foreground">
      <SoftmaxDemo>
        <h2 id="guest-code" className={h2}><Words>Bài code sai ở test nào, bạn thấy ngay test đó</Words></h2>
        <p style={order(0, 350)} className="arrive-soft mt-4.5 max-w-[32em] text-lg/relaxed text-ink-foreground/80">
          Bài nộp chạy trong môi trường cô lập với bộ test của giảng viên. Đổi dòng 3 rồi nộp thử.
        </p>
      </SoftmaxDemo>
    </section>
  );
}

export function TeachSection() {
  return (
    <section aria-labelledby="guest-teach" className="guest-gutter flex flex-wrap items-center gap-x-18 gap-y-9 py-[clamp(4rem,8vw,7.5rem)]">
      <Arrive className="w-full max-w-136 min-w-0 flex-[0_1_34rem]">
        <div className="arrive-shout">
          <MegaphoneLumi />
        </div>
      </Arrive>
      <Arrive className="min-w-0 flex-[1_1_26.25rem] max-sm:basis-full">
        <h2 id="guest-teach" className={h2}><Words>Ai cũng có thể mở khoá học trên Aolumi</Words></h2>
        <p style={order(0, 400)} className={cn(lead, 'arrive-soft mt-4.5 max-w-[38em]')}>
          Khoá miễn phí tạo được ngay. Khoá có phí cần hồ sơ chuyên môn được duyệt, xác minh danh tính và tài khoản nhận tiền. Mọi khoá đều được
          kiểm duyệt trước khi đến với học viên.
        </p>
        <p style={order(1, 400)} className={cn(lead, 'arrive-soft mt-3.5 max-w-[38em]')}>
          Bạn tự soạn quiz và bài code chấm tự động, rồi xem được học viên hay dừng ở bài nào, câu nào khó và ai có nguy cơ bỏ học.
        </p>
        <Link href="/teach" style={order(2, 400)} className={cn(darkButton, 'arrive-soft mt-6.5')}>Dạy học trên Aolumi</Link>
      </Arrive>
    </section>
  );
}

const FAQ: [string, string][] = [
  [
    'Học trên Aolumi có mất phí không?',
    'Tạo tài khoản và làm bài đánh giá kỹ năng không mất phí. Mỗi khoá có giá riêng, nhiều khoá miễn phí. Khoá có phí thanh toán bằng thẻ qua giỏ hàng.',
  ],
  [
    'Bài đánh giá kỹ năng tính điểm thế nào?',
    'Bạn trả lời 20 câu trong 25 phút. Điểm tính bằng Elo, cách xếp hạng kỳ thủ cờ vua: đúng câu khó được cộng nhiều hơn.',
  ],
  [
    'Điểm quiz và bài code trong khoá có tính vào hồ sơ kỹ năng không?',
    'Không. Chúng được chấm để bạn biết từng bài đúng hay sai. Mức thành thạo chỉ đến từ bài đánh giá kỹ năng.',
  ],
  ['Chứng chỉ được cấp khi nào?', 'Khi bạn hoàn thành mọi bài trong khoá. Chứng chỉ là file PDF có mã QR, quét mã để mở trang xác thực.'],
  [
    'Khoá học được kiểm duyệt ra sao?',
    'Mọi khoá đều được kiểm duyệt trước khi đến với học viên. Nếu chưa đạt, giảng viên nhận lại khoá kèm lý do cụ thể để chỉnh sửa.',
  ],
];

export function FaqSection() {
  return (
    <section aria-labelledby="guest-faq" className="guest-gutter flex flex-wrap gap-x-18 gap-y-6 pb-[clamp(4rem,8vw,7.5rem)]">
      <Arrive className="flex-[0_1_23.75rem]">
        <h2 id="guest-faq" className={h2}><Words>Câu hỏi thường gặp</Words></h2>
      </Arrive>
      <Arrive className="min-w-0 flex-[1_1_30rem] border-t-2 border-foreground max-sm:basis-full">
        {FAQ.map(([q, a], i) => (
          <details key={q} style={order(i)} className="arrive-soft group border-b">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-4.5 text-lg/snug font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
              {q}
              <Plus className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" strokeWidth={2.6} aria-hidden />
            </summary>
            <p className="pr-12 pb-5.5 text-[1.0625rem]/relaxed text-secondary-foreground">{a}</p>
          </details>
        ))}
      </Arrive>
    </section>
  );
}

export function SignupSection() {
  return (
    <Arrive
      as="section"
      aria-labelledby="guest-signup"
      className="on-blue guest-gutter flex flex-wrap items-end justify-between gap-x-16 gap-y-7 bg-background py-[clamp(3rem,6vw,5.5rem)] text-foreground"
    >
      <h2 id="guest-signup" className="guest-display flex-[1_1_32.5rem] text-[clamp(2.25rem,5.6vw,5.25rem)] leading-[1.05] tracking-[-0.04em] max-sm:basis-full">
        <Words>{'20 phút nữa bạn có hồ\u00a0sơ kỹ năng đầu tiên'}</Words>
      </h2>
      <div style={order(0, 500)} className="arrive-soft flex-[0_1_22.5rem]">
        <p className="mb-4.5 text-lg/relaxed text-pretty">3 phút đăng ký, 25 phút làm bài đánh giá, rồi nhận gợi ý khoá học. Không mất phí.</p>
        <Link href="/register" className={cn(buttonVariants({ size: 'lg' }), 'h-14 px-7 text-lg font-bold shadow-none hover:shadow-none')}>
          Đăng ký miễn phí
        </Link>
      </div>
    </Arrive>
  );
}

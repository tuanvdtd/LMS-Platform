import Link from 'next/link';
import { ArrowRight, BadgeCheck, CircleCheck, CirclePlay, ShieldCheck } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GuestLumi } from './guest-lumi';
import { HeroCodeLesson, RevealItem, RevealList } from './guest-motion';

const DONE_LESSONS: [string, string][] = [
  ['useState và render lại', 'Video · 12:30'],
  ['useEffect và gọi API', 'Video · 18:05'],
];

const TRUST: [typeof ShieldCheck, string][] = [
  [ShieldCheck, 'Mọi khoá đều qua kiểm duyệt'],
  [BadgeCheck, 'Chứng chỉ xác thực bằng mã QR'],
];

// Hero trang chủ khách: nền ink phẳng (không blob, không quầng sáng). Thẻ ví dụ là một khoá đang học, trong đó bài code
// vừa nộp được chấm Accepted: con số đo được là thứ khác một trang chỉ để xem video.
export function GuestHero() {
  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <div className="relative mx-auto grid w-full max-w-screen-xl grid-cols-1 items-center gap-12 px-4 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <div className="flex min-w-0 flex-col gap-6">
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance md:text-[3.25rem]">
            <span className="text-ink-builtin">Chia sẻ</span> và <span className="whitespace-nowrap text-ink-builtin">học tập</span> khoá học IT
          </h1>
          <p className="max-w-xl text-lg/relaxed text-pretty text-ink-foreground/80">
            Nơi giảng viên chia sẻ khoá học IT và người học tự học theo nhịp của mình, có bài tập chấm tự động và gợi ý
            khoá học theo năng lực.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {/* Không dùng bóng màu trên nền tối (thành quầng sáng). */}
            <Link href="/register" className={cn(buttonVariants({ size: 'lg' }), 'shadow-none hover:shadow-none')}>
              Bắt đầu miễn phí
            </Link>
            <Link
              href="/teach"
              className={cn(buttonVariants({ variant: 'ghost', size: 'lg' }), 'text-ink-foreground hover:bg-ink-hover hover:text-ink-foreground')}
            >
              Dạy học trên Aolumi <ArrowRight data-icon="inline-end" />
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-ink-muted">
            {TRUST.map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="size-4 text-ink-success" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-4 w-full max-w-md text-card-foreground lg:mt-0 lg:mr-0">
          {/* Lumi đứng trên mép thẻ (giữ chỗ sẵn nên không xô layout khi tải); nhảy mừng lúc chip Accepted hiện.
              ~1/3 trên của canvas là khoảng trống cho cú nhảy và sao: từ lg kéo lên đè vào padding hero để hero không cao thêm. */}
          <GuestLumi celebrateAfter={1000} className="relative z-10 -mb-2 ml-2 size-44 sm:size-52 lg:-mt-16 lg:size-60" />
          <div className="rounded-2xl border border-ink-border bg-card p-6 shadow-xl" aria-label="Ví dụ một khoá đang học">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-bold">React Hooks từ cơ bản đến thực chiến</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Trần Minh Anh · 14 bài</p>
              </div>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">Ví dụ</span>
            </div>
            <RevealList ordered className="mt-5 grid grid-cols-1 gap-1">
              {DONE_LESSONS.map(([title, meta]) => (
                <RevealItem key={title} className="flex items-center gap-3 rounded-lg px-3 py-2">
                  <CircleCheck className="size-4 shrink-0 text-success" aria-label="Đã học" />
                  <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{meta}</span>
                </RevealItem>
              ))}
              <HeroCodeLesson title="Viết custom hook useFetch" />
              <RevealItem className="flex items-center gap-3 rounded-lg bg-primary-soft px-3 py-2">
                <CirclePlay className="size-4 shrink-0 text-primary" aria-label="Học tiếp" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-primary">Quy tắc của Hooks</span>
                <span className="shrink-0 text-xs text-muted-foreground">Quiz · 8 câu</span>
              </RevealItem>
            </RevealList>
          </div>
        </div>
      </div>
    </section>
  );
}

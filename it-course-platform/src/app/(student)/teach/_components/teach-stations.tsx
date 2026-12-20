'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useScroll } from 'motion/react';
import { Check, CircleX, FileWarning, Timer, TriangleAlert } from 'lucide-react';
import type { RevenueTerms } from '@/types/revenue';
import { formatVnd } from '@/types/revenue';
import { cn } from '@/lib/utils';
import { ChapterDemo, ChecklistDemo, GraderDemo, OrderDemo, SplitDemo } from './teach-demos';
import { ORDER_CODE, STATIONS, type ShowcaseCourse } from './teach-data';
import { Arrive } from './teach-motion';

type Place = 'first' | 'mid' | 'last';
// Đoạn đường dọc của mỗi trạm nối liền qua phần đệm trên/dưới của section; trạm đầu bắt đầu, trạm cuối dừng ở tâm chấm.
const SEGMENT: Record<Place, string> = {
  first: 'top-4 -bottom-16 lg:-bottom-24',
  mid: '-top-16 -bottom-16 lg:-top-24 lg:-bottom-24',
  last: '-top-16 h-20 lg:-top-24 lg:h-28',
};

function Station({ index, muted, copy, demo, onActive }: { index: number; muted?: boolean; copy: ReactNode; demo: ReactNode; onActive: (i: number) => void }) {
  const s = STATIONS[index];
  const place: Place = index === 0 ? 'first' : index === STATIONS.length - 1 ? 'last' : 'mid';
  const ref = useRef<HTMLElement>(null);
  const lit = useInView(ref, { once: true, amount: 0.4 });
  const current = useInView(ref, { margin: '-45% 0px -45% 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start center', 'end center'] });
  useEffect(() => {
    if (current) onActive(index);
  }, [current, index, onActive]);
  return (
    <section
      ref={ref}
      id={`tram-${s.id}`}
      aria-labelledby={`tram-${s.id}-title`}
      className={cn('scroll-mt-28 overflow-x-clip', muted ? 'bg-muted' : 'bg-background')}
    >
      <div className="mx-auto grid max-w-screen-xl grid-cols-[2rem_minmax(0,1fr)] gap-x-4 gap-y-10 px-4 py-16 sm:gap-x-6 lg:grid-cols-[6rem_minmax(0,27.5rem)_minmax(0,1fr)] lg:gap-x-12 lg:py-24">
        <div className="relative row-span-2 lg:row-span-1">
          <span aria-hidden className={cn('absolute left-[15px] w-0.5 bg-border', SEGMENT[place])} />
          <motion.span
            aria-hidden
            className={cn('absolute left-[15px] w-0.5 origin-top bg-primary', SEGMENT[place])}
            style={{ scaleY: scrollYProgress }}
          />
          <motion.span
            aria-hidden
            animate={lit ? { scale: [0.7, 1.22, 1] } : { scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'relative grid size-8 place-items-center rounded-full border-2 text-sm font-bold transition-colors duration-500',
              lit ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground',
            )}
          >
            {index + 1}
          </motion.span>
          <span
            aria-hidden
            className={cn(
              'absolute top-11 left-0 hidden py-0.5 pr-1.5 text-xs font-semibold whitespace-nowrap text-muted-foreground lg:block',
              muted ? 'bg-muted' : 'bg-background',
            )}
          >
            {s.title}
          </span>
        </div>
        <Arrive className="min-w-0">{copy}</Arrive>
        <Arrive from="right" delay={120} className="min-w-0 lg:pt-1">
          {demo}
        </Arrive>
      </div>
    </section>
  );
}

function Copy({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  const s = STATIONS[index];
  return (
    <>
      <h2 id={`tram-${s.id}-title`} className="text-2xl leading-tight font-extrabold tracking-tight text-balance sm:text-3xl lg:text-[2.125rem]">
        <span className="sr-only">{`Trạm ${index + 1}, ${s.title}: `}</span>
        {title}
      </h2>
      <div className="mt-4 grid gap-4 text-base/relaxed text-pretty text-muted-foreground">{children}</div>
    </>
  );
}

function Facts({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2.5 text-sm text-foreground">
      {items.map((t) => (
        <li key={t} className="flex gap-2.5">
          <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2.5} aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  );
}

function OrderProgress({ active, visible }: { active: number; visible: boolean }) {
  const s = STATIONS[Math.max(active, 0)];
  return (
    <div className="pointer-events-none sticky top-header-0 z-30 h-0">
      <div className="mx-auto flex max-w-screen-xl px-4 pt-3 lg:justify-end">
        <div
          aria-hidden
          className={cn(
            'flex items-center gap-3 rounded-full border bg-card py-1.5 pr-4 pl-3 text-xs shadow-md transition-[opacity,translate] duration-300',
            visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
          )}
        >
          <span className="flex items-center gap-1">
            {STATIONS.map((st, i) => (
              <span
                key={st.id}
                className={cn('h-1.5 rounded-full transition-all duration-500', i <= active ? 'w-4 bg-primary' : 'w-1.5 bg-border')}
              />
            ))}
          </span>
          <span className="text-muted-foreground max-sm:hidden">
            Đơn <span className="font-mono">{ORDER_CODE}</span>
          </span>
          <span className="font-semibold">
            Trạm {active + 1}/5 · {s.title}
          </span>
        </div>
      </div>
    </div>
  );
}

const VERDICTS = [
  { icon: CircleX, label: 'Wrong Answer', tone: 'text-danger' },
  { icon: Timer, label: 'Time Limit', tone: 'text-warning' },
  { icon: TriangleAlert, label: 'Runtime Error', tone: 'text-tertiary' },
  { icon: FileWarning, label: 'Compile Error', tone: 'text-tertiary' },
];

const PREMIUM = [
  'Hồ sơ chuyên môn được duyệt',
  'Xác minh danh tính bằng giấy tờ qua Didit, mỗi giấy tờ chỉ cho một tài khoản',
  'Cung cấp tài khoản ngân hàng nhận doanh thu',
];

export function TeachStations({ terms, course }: { terms: RevenueTerms | null; course: ShowcaseCourse }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inside = useInView(wrap, { margin: '-30% 0px -60% 0px' });
  const [active, setActive] = useState(-1);
  return (
    <div ref={wrap} className="relative">
      <OrderProgress active={active} visible={inside && active >= 0} />
      <Station
        index={0}
        onActive={setActive}
        copy={
          <Copy index={0} title="Một chương, đủ ba kiểu bài">
            <p>
              Video được tự động chuyển đổi sang 1080p, 720p và 480p. Học viên nhận điểm và giải thích ngay sau khi nộp quiz. Bài code được chấm tự động theo test case.
            </p>
            <Facts items={['Học viên xem tiếp từ chỗ dừng', 'Video quay ngang, từ 720p trở lên', 'Soạn từng chương và lưu nháp bất cứ lúc nào']} />
          </Copy>
        }
        demo={<ChapterDemo />}
      />
      <Station
        index={1}
        muted
        onActive={setActive}
        copy={
          <Copy index={1} title="Người cùng chuyên môn duyệt khoá của bạn">
            <p>
              Mọi khoá học, kể cả khoá miễn phí, cần hoàn thành checklist trước khi gửi duyệt. Moderator phụ trách danh mục sẽ xét duyệt và nêu lý do cụ thể nếu khoá học cần chỉnh sửa.
            </p>
            <Facts items={['Người gửi và người duyệt luôn là hai người khác nhau']} />
          </Copy>
        }
        demo={<ChecklistDemo />}
      />
      <Station
        index={2}
        onActive={setActive}
        copy={
          <Copy index={2} title="Dạy miễn phí ngay hôm nay. Bán khoá học khi trở thành giảng viên cao cấp.">
            <p>Mọi tài khoản đều có thể trở thành giảng viên. Để đặt giá cho khoá học, bạn cần đáp ứng thêm ba điều kiện.</p>
          </Copy>
        }
        demo={
          <div className="grid grid-cols-1 gap-8">
            <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
              <div className="border-t-2 pt-4">
                <h3 className="text-lg font-extrabold">Giảng viên</h3>
                <p className="mt-1 text-sm text-muted-foreground">Kích hoạt ngay tại trang này</p>
                <ul className="mt-4 grid gap-3 text-sm">
                  {['Soạn và xuất bản khoá miễn phí', 'Quiz, bài code, hỏi đáp với học viên', 'Không cần hồ sơ trước'].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2.5} aria-hidden />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t-2 border-primary pt-4">
                <h3 className="text-lg font-extrabold">Giảng viên cao cấp</h3>
                <p className="mt-1 text-sm text-muted-foreground">Đặt giá cho khoá và nhận doanh thu</p>
                <ol className="mt-4 grid gap-3 text-sm">
                  {PREMIUM.map((t, i) => (
                    <li key={t} className="flex gap-2.5">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                        {i + 1}
                      </span>
                      {t}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <OrderDemo course={course} />
          </div>
        }
      />
      <Station
        index={3}
        muted
        onActive={setActive}
        copy={
          <Copy index={3} title="Viết test một lần, mọi bài nộp được chấm tự động.">
            <p>
              Bài nộp được chạy trong môi trường cô lập và trả kết quả theo từng test. Học viên biết chính xác phần cần sửa, bạn không cần chấm thủ công.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground" aria-label="Các kết quả chấm khác">
              {VERDICTS.map(({ icon: Icon, label, tone }) => (
                <li key={label} className="flex items-center gap-1.5">
                  <Icon className={cn('size-4', tone)} aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
          </Copy>
        }
        demo={<GraderDemo />}
      />
      <Station
        index={4}
        onActive={setActive}
        copy={
          <Copy
            index={4}
            title={terms ? `Bạn nhận ${terms.sharePct}% số tiền học viên thực trả` : 'Bạn nhận phần lớn số tiền học viên thực trả'}
          >
            <p>
              Tính trên số tiền sau mã giảm giá, áp dụng cùng một tỷ lệ cho mọi giảng viên. Doanh thu được chốt vào cuối mỗi tháng; số dư
              {terms ? ` từ ${formatVnd(terms.payoutMinVnd)}` : ' đủ ngưỡng'} được chuyển khoản, phần chưa đủ được cộng dồn sang kỳ sau.
            </p>
          </Copy>
        }
        demo={terms ? <SplitDemo pct={terms.sharePct} payoutMin={terms.payoutMinVnd} price={course.price} /> : null}
      />
    </div>
  );
}

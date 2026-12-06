import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CircleCheck,
  CircleHelp,
  ClipboardCheck,
  Clock,
  CodeXml,
  Hourglass,
  PencilLine,
  ShieldCheck,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { buttonVariants } from '@/components/ui/button';
import { SkillMasteryBar } from '@/components/shared/product-ui';
import { cn } from '@/lib/utils';
import { GuestScene } from './guest-lumi';
import { Reveal, RevealItem, RevealList, VerdictDemo } from './guest-motion';

const inner = 'mx-auto w-full max-w-screen-xl px-4 py-16 lg:py-24';
const h2 = 'text-3xl font-extrabold tracking-tight text-foreground md:text-4xl';
const lead = 'mt-3 max-w-2xl text-lg/relaxed text-pretty text-secondary-foreground';

// ─── Nỗi đau → cách giải ────────────────────────────────────────────────────────

const PAINS: [string, string][] = [
  ['Xem hết video nhưng không chắc mình làm được', 'Nộp bài code, máy chấm trả kết quả từng test trong vài giây.'],
  ['Không biết mình yếu ở topic nào', 'Bài đánh giá 12 câu cho ra mức thành thạo của bạn ở từng topic.'],
  ['Không biết nên học gì tiếp', 'Gợi ý khoá kèm lý do, dựa trên chính kết quả của bạn.'],
];

export function PainSection() {
  return (
    <section aria-labelledby="guest-pain" className="bg-background">
      <div className={cn(inner, 'grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16')}>
        <Reveal className="order-2 lg:order-1">
          <GuestScene artboard="Study" label="Minh hoạ: Lumi chấm từng topic trên bảng trắng, mỗi dấu hỏi thành một thanh kỹ năng" />
        </Reveal>
        <div className="order-1 lg:order-2">
          <Reveal>
            <h2 id="guest-pain" className={h2}>Tự học lập trình, khó nhất là biết mình đang ở đâu</h2>
            <p className={lead}>Ba câu hỏi người tự học hay gặp, và cách Aolumi trả lời bằng số liệu của chính bạn.</p>
          </Reveal>
          <RevealList className="mt-8 divide-y border-y">
            {PAINS.map(([pain, fix]) => (
              <RevealItem key={pain} className="py-5">
                <p className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <CircleHelp className="size-4 shrink-0" aria-hidden />
                  {pain}
                </p>
                <p className="mt-2 flex items-start gap-2.5 font-semibold text-foreground">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {fix}
                </p>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}

// ─── Hai điểm khác biệt, mỗi điểm là một mảnh giao diện ──────────────────────────

function AssessmentFragment() {
  const options = ['Sau mỗi lần render', 'Một lần, sau lần render đầu tiên', 'Trước lần render đầu tiên', 'Khi component bị gỡ khỏi trang'];
  return (
    <figure aria-label="Ví dụ màn hình bài đánh giá kỹ năng" className="rounded-xl border bg-card p-5 shadow-lg">
      <div aria-hidden>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Bài đánh giá · React JS</p>
          <span className="flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs font-semibold text-secondary-foreground">
            <Clock className="size-3.5" />
            08:42
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="font-mono">Câu 7/12</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-[58%] rounded-full bg-primary" />
          </div>
        </div>
        <p className="mt-4 font-semibold">useEffect với mảng phụ thuộc rỗng chạy khi nào?</p>
        <div className="mt-3 grid gap-2">
          {options.map((o, i) => (
            <div
              key={o}
              className={cn(
                'flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm',
                i === 1 ? 'border-primary bg-primary-soft font-medium text-foreground' : 'text-secondary-foreground',
              )}
            >
              <span className={cn('grid size-4 shrink-0 place-items-center rounded-full border-2', i === 1 ? 'border-primary' : 'border-muted-foreground/40')}>
                {i === 1 && <span className="size-1.5 rounded-full bg-primary" />}
              </span>
              {o}
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Trả lời đúng thì câu sau khó hơn.</p>
      </div>
    </figure>
  );
}

function RecommendFragment() {
  return (
    <figure aria-label="Ví dụ hồ sơ kỹ năng và một gợi ý khoá học kèm lý do" className="rounded-xl border bg-card p-5 shadow-lg">
      <div aria-hidden>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Hồ sơ kỹ năng của bạn</p>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">Ví dụ</span>
        </div>
        <div className="mt-4 grid gap-3">
          <SkillMasteryBar name="HTML & CSS" pct={82} />
          <SkillMasteryBar name="JavaScript" pct={64} />
          <SkillMasteryBar name="React JS" pct={35} />
        </div>
        <div className="mt-5 rounded-lg bg-muted p-4">
          <p className="flex items-start gap-2 text-sm font-semibold">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
            Gợi ý vì bạn đạt 35% ở topic React JS
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
              <CodeXml className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">React Hooks từ cơ bản đến thực chiến</p>
              <p className="text-xs text-muted-foreground">Trần Minh Anh · 14 bài · dạy đúng topic React JS</p>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

const FEATURES: { id: string; title: string; body: string; facts: string[]; visual: React.ReactNode }[] = [
  {
    id: 'grading',
    title: 'Nộp bài code, biết đúng sai từng test',
    body: 'Lời giải chạy trong sandbox cô lập với bộ test của giảng viên. Kết quả về sau vài giây, điểm tính theo số test đạt.',
    facts: ['Accepted, Wrong Answer, Time Limit, Runtime Error, Compile Error', 'Quiz trắc nghiệm cũng chấm ngay khi nộp', 'Xem lại từng lần nộp và kết quả'],
    visual: <VerdictDemo />,
  },
  {
    id: 'assessment',
    title: '15 phút để biết mình đang ở đâu',
    body: 'Bài đánh giá kỹ năng gồm 12 câu thích ứng: đúng thì câu sau khó hơn, sai thì dễ hơn. Điểm tính theo Elo, cách xếp hạng kỳ thủ cờ vua: trả lời đúng câu khó được cộng nhiều hơn. Kết quả là mức thành thạo của bạn ở từng topic.',
    facts: ['Câu hỏi do Aolumi soạn theo từng topic', 'Kết quả vào hồ sơ kỹ năng của bạn', 'Điểm quiz và bài code trong khoá không cộng vào, ai cũng được đo cùng một thước'],
    visual: <AssessmentFragment />,
  },
  {
    id: 'recommend',
    title: 'Biết nên học gì tiếp, kèm lý do bằng con số',
    body: 'Topic nào bạn còn yếu trong hồ sơ kỹ năng, Aolumi gợi ý khoá dạy đúng topic đó và nói rõ vì sao. Gợi ý nào không nêu được lý do thì không hiện.',
    facts: ['Có xét topic cần học trước topic bạn đang yếu', 'Mục tiêu và nghề bạn chọn lúc đăng ký cũng được tính', 'Lý do là con số của chính bạn, ví dụ mức thành thạo 35%'],
    visual: <RecommendFragment />,
  },
];

export function ShowcaseSection() {
  return (
    <section aria-labelledby="guest-showcase" className="border-y bg-muted">
      <div className={inner}>
        <Reveal className="max-w-2xl">
          <h2 id="guest-showcase" className={h2}>Mỗi bước học đều có con số đi kèm</h2>
          <p className={lead}>Ba thứ làm Aolumi khác một trang chỉ để xem video.</p>
        </Reveal>
        <div className="mt-16 grid gap-20 lg:gap-28">
          {FEATURES.map((f, i) => (
            <article key={f.id} aria-labelledby={`feat-${f.id}`} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className={cn(i % 2 === 1 && 'lg:order-2')}>
                <Reveal>
                  <h3 id={`feat-${f.id}`} className="text-2xl font-bold tracking-tight">{f.title}</h3>
                  <p className="mt-3 max-w-lg text-base/relaxed text-secondary-foreground">{f.body}</p>
                </Reveal>
                <RevealList className="mt-6 grid gap-3">
                  {f.facts.map((fact) => (
                    <RevealItem key={fact} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                        <Check className="size-3" strokeWidth={3} aria-hidden />
                      </span>
                      {fact}
                    </RevealItem>
                  ))}
                </RevealList>
              </div>
              <Reveal delay={0.15} className="rounded-2xl bg-secondary p-5 sm:p-8">
                {f.visual}
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Giảng viên + kiểm duyệt ────────────────────────────────────────────────────

const TEACH_POINTS = [
  'Tạo khoá miễn phí ngay khi trở thành giảng viên',
  'Tự soạn quiz và bài code chấm tự động cho học viên',
  'Dashboard cho biết doanh thu, đoạn video học viên hay bỏ dở, câu hỏi khó và học viên có nguy cơ bỏ học',
  'Bán khoá có phí khi hồ sơ chuyên môn được duyệt, danh tính đã xác minh và có tài khoản nhận tiền',
];

const FLOW: [string, string, LucideIcon, string][] = [
  ['Nháp', 'Soạn chương, bài giảng, quiz', PencilLine, 'bg-secondary text-secondary-foreground'],
  ['Chờ duyệt', 'Chuyên gia theo chủ đề xem xét', Hourglass, 'bg-warning-soft text-warning'],
  ['Đã duyệt', 'Lên danh sách khoá học', CircleCheck, 'bg-success-soft text-success'],
];

export function TeachSection() {
  return (
    <section aria-labelledby="guest-teach" className="border-y bg-muted">
      <div className={cn(inner, 'grid items-center gap-12 lg:grid-cols-2 lg:gap-16')}>
        <div>
          <Reveal>
            <h2 id="guest-teach" className={h2}>Chia sẻ kiến thức IT của bạn</h2>
            <p className={lead}>Ai cũng trở thành giảng viên được ngay khi bấm một nút.</p>
          </Reveal>
          <RevealList className="mt-8 grid gap-3 text-secondary-foreground">
            {TEACH_POINTS.map((t) => (
              <RevealItem key={t} className="flex gap-3">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                {t}
              </RevealItem>
            ))}
          </RevealList>
          <Reveal delay={0.2} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/teach" className={buttonVariants({ size: 'lg' })}>
              Dạy học trên Aolumi <ArrowRight data-icon="inline-end" />
            </Link>
            <p className="flex items-center gap-2 text-sm font-medium text-secondary-foreground">
              <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
              Mọi khoá học đều được kiểm duyệt trước khi đến với học viên
            </p>
          </Reveal>
        </div>
        <div className="relative">
          <Reveal>
            <GuestScene artboard="Teach" label="Minh hoạ: Lumi soạn khung chương trình, từng bài được đánh dấu xong và khoá được duyệt" />
          </Reveal>
          <RevealList ordered className="relative -mt-10 grid gap-2 px-4 sm:mx-6 sm:-mt-16 sm:grid-cols-3 sm:px-0" >
            {FLOW.map(([title, desc, Icon, tone]) => (
              <RevealItem key={title} className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-lg sm:flex-col sm:items-start">
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', tone)}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}

// ─── Hỏi đáp ─────────────────────────────────────────────────────────────────────

const FAQ: [string, string][] = [
  [
    'Học trên Aolumi có mất phí không?',
    'Tạo tài khoản và làm bài đánh giá kỹ năng không mất phí. Mỗi khoá có giá riêng, nhiều khoá miễn phí. Khoá có phí thanh toán bằng thẻ qua giỏ hàng.',
  ],
  [
    'Bài đánh giá kỹ năng hoạt động thế nào?',
    'Bạn chọn một topic và trả lời 12 câu trong 15 phút. Câu hỏi đổi độ khó theo câu trả lời của bạn, điểm tính bằng Elo (cách xếp hạng kỳ thủ cờ vua). Kết quả là mức thành thạo topic đó trong hồ sơ kỹ năng.',
  ],
  [
    'Điểm quiz và bài code trong khoá có tính vào hồ sơ kỹ năng không?',
    'Không. Chúng được chấm để bạn biết từng bài đúng hay sai. Mức thành thạo chỉ đến từ bài đánh giá kỹ năng, để mọi người được đo bằng cùng một thước.',
  ],
  [
    'Chứng chỉ được cấp khi nào?',
    'Khi bạn hoàn thành mọi bài trong khoá. Chứng chỉ là file PDF có mã QR, ai quét mã cũng mở được trang xác thực.',
  ],
  [
    'Ai cũng dạy được trên Aolumi?',
    'Đúng vậy. Bấm "Trở thành giảng viên" ở trang Dạy học là tạo được khoá miễn phí. Muốn bán khoá có phí, bạn cần hồ sơ chuyên môn được duyệt, xác minh danh tính bằng giấy tờ tuỳ thân và khai tài khoản ngân hàng nhận doanh thu.',
  ],
  [
    'Khoá học được kiểm duyệt ra sao?',
    'Mọi khoá học đều được kiểm duyệt trước khi đến với học viên, kể cả khoá miễn phí. Nếu chưa đạt, giảng viên nhận lại khoá kèm lý do cụ thể để sửa rồi gửi duyệt lại.',
  ],
];

export function FaqSection() {
  return (
    <section aria-labelledby="guest-faq" className="bg-background">
      <div className={cn(inner, 'grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16')}>
        <div>
          <Reveal>
            <h2 id="guest-faq" className={h2}>Câu hỏi thường gặp</h2>
            <p className={lead}>Những điều người học và giảng viên hay hỏi trước khi bắt đầu.</p>
          </Reveal>
          <Reveal delay={0.15} className="mt-8 hidden max-w-md lg:block">
            <GuestScene artboard="Ask" label="Minh hoạ: Lumi soi câu hỏi bằng kính lúp và tìm ra câu trả lời" />
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <Accordion className="rounded-2xl border bg-card px-6 shadow-xs">
            {FAQ.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="py-5 text-base font-semibold hover:no-underline">{q}</AccordionTrigger>
                <AccordionContent className="pb-5 text-base/relaxed text-secondary-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}

// ─── CTA cuối trang ──────────────────────────────────────────────────────────────
// Nền trắng + panel xanh sương: tách khỏi khối hỏi đáp (nền sương) phía trên và footer tối phía dưới.
// Lumi đi qua đúng 3 bước bên trái ngay trên một cửa sổ app.

const START_STEPS: [string, string, string, LucideIcon][] = [
  ['Tạo tài khoản', 'Xác minh email rồi chọn mục tiêu học (3 câu).', '3 phút', UserPlus],
  ['Làm bài đánh giá kỹ năng', '12 câu, chấm mức thành thạo theo từng topic.', '15 phút', ClipboardCheck],
  ['Nhận gợi ý khoá học', 'Kèm lý do, dựa trên topic bạn còn yếu.', 'Ngay sau bài', Sparkles],
];

export function SignupSection() {
  return (
    <section aria-labelledby="guest-signup" className="bg-background">
      <div className="mx-auto w-full max-w-screen-xl px-4 py-16 lg:py-24">
        <Reveal className="grid items-center gap-10 overflow-hidden rounded-2xl bg-primary-soft px-6 py-10 sm:px-12 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:py-14">
          <div className="flex flex-col items-start gap-5">
            <h2 id="guest-signup" className="text-3xl font-extrabold tracking-tight text-balance text-foreground md:text-4xl">
              Bắt đầu học theo năng lực của bạn
            </h2>
            <p className="max-w-lg text-lg/relaxed text-pretty text-secondary-foreground">
              Khoảng 20 phút từ lúc đăng ký đến khi bạn có hồ sơ kỹ năng và gợi ý khoá học đầu tiên.
            </p>
            <RevealList ordered className="flex w-full max-w-lg flex-col">
              {START_STEPS.map(([title, desc, time, Icon], i) => (
                <RevealItem key={title} className="relative flex gap-4 pb-5 last:pb-0">
                  {/* Đường nối giữa các bước, bỏ ở bước cuối */}
                  {i < START_STEPS.length - 1 && <span className="absolute top-10 bottom-1 left-5 w-px bg-primary/20" aria-hidden />}
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-primary">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-semibold">{title}</p>
                      <span className="shrink-0 text-xs text-secondary-foreground">{time}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-secondary-foreground">{desc}</p>
                  </div>
                </RevealItem>
              ))}
            </RevealList>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/register" className={buttonVariants({ size: 'lg' })}>
                Bắt đầu miễn phí
              </Link>
              <Link href="/courses" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                Khám phá khoá học <ArrowRight data-icon="inline-end" />
              </Link>
            </div>
          </div>
          <GuestScene
            artboard="Start"
            label="Minh hoạ: Lumi lần lượt tạo tài khoản, làm bài đánh giá và nhận gợi ý khoá học trên ứng dụng Aolumi"
          />
        </Reveal>
      </div>
    </section>
  );
}

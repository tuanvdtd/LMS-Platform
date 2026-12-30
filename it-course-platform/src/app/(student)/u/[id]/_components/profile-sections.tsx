import Link from 'next/link';
import { BookOpen, ChevronDown, CircleCheck, Lock, ShieldCheck } from 'lucide-react';
import { fmtDate } from '@/lib/date';
import { RATING_MAX, RATING_MIN, ratingPos } from '@/lib/skills';
import { CertificateImage } from '@/components/certificate/certificate-image';
import { PostRow } from '@/components/post/post-card';
import { CatalogCourseCard, COURSE_GRID_WITH_SIDEBAR } from '@/components/shared/catalog-course-card';
import { CourseThumb } from '@/components/shared/course-thumb';
import { Badge } from '@/components/ui/badge';
import type { PostCard } from '@/types/post';
import type { PublicProfile } from '@/types/profile';

const rowLink =
  'rounded-sm font-semibold text-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50';

// Số mục hiện sẵn; phần còn lại nằm trong <details> "Xem thêm" để người có vài chục chứng chỉ không đẩy trang dài ra.
const CERT_FIRST = 6;
const ROW_FIRST = 5;

// Danh sách mục có nội dung, theo đúng thứ tự hiển thị. Dùng chung cho thân trang và thanh mục.
export function sectionsOf(p: PublicProfile, posts: PostCard[]) {
  const l = p.learning;
  return [
    p.bio && { id: 'gioi-thieu', label: 'Giới thiệu' },
    p.teaching && { id: 'giang-day', label: 'Giảng dạy' },
    posts.length && { id: 'bai-viet', label: 'Bài viết' },
    l?.skills.length && { id: 'ky-nang', label: 'Kỹ năng' },
    l?.inProgress.length && { id: 'dang-hoc', label: 'Đang học' },
    l?.completed.length && { id: 'da-hoan-thanh', label: 'Đã hoàn thành' },
    l?.certificates.length && { id: 'chung-chi', label: 'Chứng chỉ' },
  ].filter((s): s is { id: string; label: string } => !!s);
}

function Section({ id, title, count, children }: { id: string; title: string; count?: number; children: React.ReactNode }) {
  return (
    // scroll-mt: header (4rem) + thanh mục dính (2.75rem) + khoảng thở.
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-32">
      <h2 id={`${id}-h`} className="mb-4 flex items-baseline gap-2 text-xl font-bold tracking-tight text-foreground">
        {title}
        {count !== undefined && <span className="text-sm font-medium text-muted-foreground tabular-nums">{count}</span>}
      </h2>
      {children}
    </section>
  );
}

// Phần dư của một danh sách dài: đóng sẵn, mở bằng <details> gốc của trình duyệt (không cần JS, Ctrl+F vẫn tìm thấy).
function More({ count, noun, children }: { count: number; noun: string; children: React.ReactNode }) {
  if (count <= 0) return null;
  return (
    <details className="group">
      <summary className="mt-4 inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-sm text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 group-open:hidden [&::-webkit-details-marker]:hidden">
        Xem thêm {count} {noun}
        <ChevronDown className="size-4" aria-hidden />
      </summary>
      {children}
    </details>
  );
}

type RowCourse = { slug: string; title: string; thumbnailUrl: string; instructorName: string };

// Một dòng khoá học: ảnh nhỏ, tên + giảng viên, cột phải là tiến độ hoặc ngày xong.
function CourseRow({ course, children }: { course: RowCourse; children: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
      <CourseThumb src={course.thumbnailUrl} size="sm" className="max-sm:w-24" />
      <div className="min-w-0 flex-1 basis-48">
        <Link href={`/course/${course.slug}`} className={`${rowLink} line-clamp-2 text-sm leading-snug sm:text-base`}>
          {course.title}
        </Link>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{course.instructorName}</p>
      </div>
      {children}
    </li>
  );
}

// Danh sách dòng có giới hạn: ROW_FIRST dòng đầu, phần còn lại sau "Xem thêm".
function Rows<T>({ items, render }: { items: T[]; render: (item: T) => React.ReactNode }) {
  const rest = items.slice(ROW_FIRST);
  return (
    <>
      <ul className="divide-y border-y">{items.slice(0, ROW_FIRST).map(render)}</ul>
      <More count={rest.length} noun="khoá học">
        <ul className="divide-y border-b">{rest.map(render)}</ul>
      </More>
    </>
  );
}

type Cert = NonNullable<PublicProfile['learning']>['certificates'][number];

// Thẻ chứng chỉ gọn: mặt chứng chỉ thu nhỏ + tên, ngày cấp, mã số. Cả thẻ là link sang trang xác thực.
function CertCard({ c }: { c: Cert }) {
  return (
    <li>
      <Link href={`/verify/${c.serialNo}`} className="card-interactive flex h-full items-start gap-3 p-3">
        <CertificateImage serial={c.serialNo} alt="" className="w-28 shrink-0 rounded-md" />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="line-clamp-2 text-sm leading-snug font-semibold text-foreground">{c.courseTitle}</span>
          <span className="text-xs text-muted-foreground">
            Cấp ngày <span className="tabular-nums">{fmtDate(c.issuedAt)}</span>
          </span>
          <span className="truncate font-mono text-xs text-muted-foreground">{c.serialNo}</span>
          <Badge variant="success" className="mt-1"><ShieldCheck data-icon="inline-start" />Hợp lệ</Badge>
        </span>
      </Link>
    </li>
  );
}

const CERT_GRID = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3';
const POST_GRID = 'grid gap-x-8 gap-y-1 lg:grid-cols-2';
const POST_FIRST = 6;

export function ProfileSections({ profile: p, posts }: { profile: PublicProfile; posts: PostCard[] }) {
  const l = p.learning;
  const hasLearning = !!l && (l.skills.length > 0 || l.inProgress.length > 0 || l.completed.length > 0 || l.certificates.length > 0);

  return (
    <div className="flex min-w-0 flex-col gap-12">
      {p.bio && (
        <Section id="gioi-thieu" title="Giới thiệu">
          <p className="max-w-[68ch] text-base leading-relaxed whitespace-pre-line text-foreground">{p.bio}</p>
        </Section>
      )}

      {p.teaching && (
        <Section id="giang-day" title="Giảng dạy" count={p.teaching.courses.length}>
          {p.teaching.courses.length ? (
            <div className={COURSE_GRID_WITH_SIDEBAR}>
              {p.teaching.courses.map((c) => (
                <CatalogCourseCard key={c.id} course={c} hideInstructor />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{p.name} chưa xuất bản khoá học nào.</p>
          )}
        </Section>
      )}

      {posts.length > 0 && (
        <Section id="bai-viet" title="Bài viết" count={posts.length}>
          <div className={POST_GRID}>
            {posts.slice(0, POST_FIRST).map((post) => (
              <PostRow key={post.id} post={post} showAuthor={false} />
            ))}
          </div>
          <More count={posts.length - POST_FIRST} noun="bài viết">
            <div className={`mt-1 ${POST_GRID}`}>
              {posts.slice(POST_FIRST).map((post) => (
                <PostRow key={post.id} post={post} showAuthor={false} />
              ))}
            </div>
          </More>
        </Section>
      )}

      {l && l.skills.length > 0 && (
        <Section id="ky-nang" title="Kỹ năng" count={l.skills.length}>
          <p className="mb-5 max-w-[68ch] text-sm text-muted-foreground">
            Điểm dựa trên kết quả bài đánh giá kỹ năng của Aolumi.
          </p>
          <ul className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
            {/* Trang công khai: thanh một màu + con số. Không gắn nhãn Yếu / Vững hay tô đỏ lên hồ sơ của người khác. */}
            {l.skills.map((s) => (
              <li key={s.slug} className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <Link href={`/topic/${s.slug}`} className={`${rowLink} truncate`}>
                    {s.name}
                  </Link>
                  <span className="font-mono font-semibold text-foreground tabular-nums">{s.rating} Elo</span>
                </div>
                <div
                  role="meter"
                  aria-label={s.name}
                  aria-valuenow={s.rating}
                  aria-valuemin={Math.min(RATING_MIN, s.rating)}
                  aria-valuemax={Math.max(RATING_MAX, s.rating)}
                  aria-valuetext={`${s.rating} Elo`}
                  className="h-2 overflow-hidden rounded-full bg-secondary"
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${ratingPos(s.rating)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {l && l.inProgress.length > 0 && (
        <Section id="dang-hoc" title="Đang học" count={l.inProgress.length}>
          <Rows
            items={l.inProgress}
            render={(c) => (
              <CourseRow key={c.slug} course={c}>
                <div className="flex w-full items-center gap-3 sm:w-44">
                  <div
                    role="progressbar"
                    aria-label={`Đã học ${c.progressPct}%`}
                    aria-valuenow={c.progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2 flex-1 overflow-hidden rounded-full bg-secondary"
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${c.progressPct}%` }} />
                  </div>
                  <span className="w-10 text-right font-mono text-sm font-semibold text-foreground tabular-nums">{c.progressPct}%</span>
                </div>
              </CourseRow>
            )}
          />
        </Section>
      )}

      {l && l.completed.length > 0 && (
        <Section id="da-hoan-thanh" title="Đã hoàn thành" count={l.completed.length}>
          <Rows
            items={l.completed}
            render={(c) => (
              <CourseRow key={c.slug} course={c}>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="success"><CircleCheck data-icon="inline-start" />Hoàn thành</Badge>
                  <span className="tabular-nums">{fmtDate(c.completedAt)}</span>
                </p>
              </CourseRow>
            )}
          />
        </Section>
      )}

      {l && l.certificates.length > 0 && (
        <Section id="chung-chi" title="Chứng chỉ" count={l.certificates.length}>
          <p className="mb-4 text-sm text-muted-foreground">Chọn một chứng chỉ để xem trang xác thực.</p>
          <ul className={CERT_GRID}>
            {l.certificates.slice(0, CERT_FIRST).map((c) => (
              <CertCard key={c.serialNo} c={c} />
            ))}
          </ul>
          <More count={l.certificates.length - CERT_FIRST} noun="chứng chỉ">
            <ul className={`${CERT_GRID} mt-3`}>
              {l.certificates.slice(CERT_FIRST).map((c) => (
                <CertCard key={c.serialNo} c={c} />
              ))}
            </ul>
          </More>
        </Section>
      )}

      {/* Phần học tập không có gì để hiện: nói rõ là riêng tư hay chỉ là chưa có, đừng để trang trống. */}
      {!hasLearning && (
        <p className="flex max-w-[68ch] items-start gap-2.5 text-sm text-muted-foreground">
          {l ? (
            <>
              <BookOpen className="mt-0.5 size-4 shrink-0" aria-hidden />
              {p.name} chưa có khoá học, chứng chỉ hay điểm kỹ năng nào để hiển thị.
            </>
          ) : (
            <>
              <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
              {p.name} để phần học tập ở chế độ riêng tư. Khoá đang học, chứng chỉ và điểm kỹ năng không được hiển thị.
            </>
          )}
        </p>
      )}
    </div>
  );
}

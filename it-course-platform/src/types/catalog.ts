// Khớp API back-end/src/catalog. File thuần, không import alias → test bằng node:test.
export type SkillLevel = 'all_levels' | 'beginner' | 'intermediate' | 'advanced';
export type CatalogSort = 'relevance' | 'newest' | 'popular' | 'price_asc' | 'price_desc';

export interface CourseCard {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  thumbnailUrl: string; // khoá published luôn có ảnh bìa
  priceAmount: number;
  currency: string;
  level: SkillLevel | null;
  ratingAvg: number;
  ratingCount: number;
  enrollmentCount: number;
  lectureCount: number;
  totalDurationSec: number;
  exerciseCount: number; // bài code chấm tự động
  quizCount: number; // quiz + bài kiểm tra thử
  instructor: { id: string; name: string };
}

// Số khoá còn lại nếu chọn từng mục trong cột bộ lọc.
export interface CourseFacets {
  level: Partial<Record<SkillLevel, number>>;
  price: { free: number; paid: number };
  lang: { vi: number; en: number };
}

export interface CourseList {
  items: CourseCard[];
  total: number;
  page: number;
  limit: number;
  topic: { slug: string; name: string } | null;
  facets?: CourseFacets; // chỉ có khi gọi kèm facets=true
}

export interface CourseDetail extends CourseCard {
  description: string | null;
  language: string;
  learningObjectives: string[];
  requirements: string[];
  targetAudience: string[];
  promoVideoUrl: string | null;
  publishedAt: string;
  updatedAt: string;
  alsoEnrolled: CourseCard[]; // khoá hay được học cùng; rỗng = chưa đủ dữ liệu, ẩn khối
  similarContent: CourseCard[]; // khoá có nội dung gần khoá này; rỗng = chưa có embedding / không khoá nào đủ giống, ẩn khối
  category: { slug: string; name: string; parent: { slug: string; name: string } | null } | null;
  topics: { slug: string; name: string }[];
  instructor: { id: string; name: string; image: string | null; headline: string | null };
}

export interface CurriculumSection {
  id: string;
  title: string;
  items: { id: string; type: 'lecture' | 'quiz' | 'practice_test' | 'coding_exercise'; title: string; durationSec: number; lectureKind?: 'video' | 'document' | null; isPreview: boolean }[];
}

export interface CatalogParams {
  q?: string;
  level?: SkillLevel[]; // không bao giờ là mảng rỗng
  price?: 'free' | 'paid';
  lang?: 'vi' | 'en';
  sort?: CatalogSort;
  page: number;
}

// id của khu danh sách khoá, đích cuộn tới khi đổi trang hoặc bộ lọc.
export const RESULTS_ID = 'tat-ca-khoa-hoc';
export const NO_FILTERS = { level: undefined, price: undefined, lang: undefined } satisfies Partial<CatalogParams>;
export const countFilters = (p: CatalogParams) => (p.level?.length ?? 0) + (p.price ? 1 : 0) + (p.lang ? 1 : 0);

const LEVELS: SkillLevel[] = ['all_levels', 'beginner', 'intermediate', 'advanced'];
const SORTS: CatalogSort[] = ['relevance', 'newest', 'popular', 'price_asc', 'price_desc'];

// Có từ khoá thì mặc định xếp theo độ liên quan; không có từ khoá thì không có gì để so độ liên quan.
export const defaultSort = (q?: string): CatalogSort => (q ? 'relevance' : 'newest');

export function formatHoursMinutes(sec: number): string {
  const total = sec > 0 ? Math.max(1, Math.round(sec / 60)) : 0;
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} phút`;
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}

type CurriculumItem = CurriculumSection['items'][number];

export const countItems = (items: CurriculumItem[], type: CurriculumItem['type']) => items.filter((i) => i.type === type).length;

// "5 bài giảng · 1 quiz · 1 bài code · 52 phút" — đếm cả quiz/bài code vì đó là điểm khác biệt của khoá.
export function curriculumSummary(items: CurriculumItem[]): string {
  const parts = [`${countItems(items, 'lecture')} bài giảng`];
  const quiz = countItems(items, 'quiz');
  const code = countItems(items, 'coding_exercise');
  if (quiz) parts.push(`${quiz} quiz`);
  if (code) parts.push(`${code} bài code`);
  if (countItems(items, 'practice_test')) parts.push('kiểm tra cuối khoá');
  const sec = items.reduce((n, i) => n + (i.type === 'lecture' ? i.durationSec : 0), 0);
  if (sec > 0) parts.push(formatHoursMinutes(sec));
  return parts.join(' · ');
}

export function parseCatalogParams(sp: Record<string, string | string[] | undefined>): CatalogParams {
  const one = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string).trim() : undefined);
  const out: CatalogParams = { page: 1 };
  const q = one('q');
  if (q) out.q = q.slice(0, 100);
  const picked = one('level')?.split(',');
  const level = LEVELS.filter((l) => picked?.includes(l));
  if (level.length) out.level = level;
  const price = one('price');
  if (price === 'free' || price === 'paid') out.price = price;
  const lang = one('lang');
  if (lang === 'vi' || lang === 'en') out.lang = lang;
  const sort = one('sort');
  if (sort && (SORTS as string[]).includes(sort) && (sort !== 'relevance' || out.q)) out.sort = sort as CatalogSort;
  const page = Number(one('page'));
  if (Number.isInteger(page) && page > 1) out.page = page;
  return out;
}

// Đổi bộ lọc/sort → về trang 1 (trừ khi patch chính là page). Bỏ giá trị mặc định cho URL gọn.
export function catalogHref(base: string, params: CatalogParams, patch: Partial<CatalogParams>): string {
  const next: CatalogParams = { ...params, ...patch, page: patch.page ?? 1 };
  const sp = new URLSearchParams();
  if (next.q) sp.set('q', next.q);
  if (next.level?.length) sp.set('level', next.level.join(','));
  if (next.price) sp.set('price', next.price);
  if (next.lang) sp.set('lang', next.lang);
  if (next.sort && next.sort !== defaultSort(next.q) && (next.sort !== 'relevance' || next.q)) sp.set('sort', next.sort);
  if (next.page > 1) sp.set('page', String(next.page));
  const s = sp.toString().replaceAll('%2C', ',');
  return s ? `${base}?${s}` : base;
}

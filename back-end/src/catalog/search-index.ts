import { Injectable } from '@nestjs/common';
import MiniSearch, { type Options, type Query, type SearchOptions } from 'minisearch';
import { PrismaService } from '../infra/prisma.service.js';
import { IT_CONCEPTS } from './it-concepts.js';

// "hoc may" khớp "Học máy". Đ không tách được bằng NFD nên thay tay.
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
}

type Word = { joined: string; parts: string[] };

// Gộp dấu trước khi tách: bộ gõ macOS gửi chữ dạng tổ hợp, tách trước sẽ cắt "học" làm đôi ở dấu.
// Dấu câu ngắt đoạn để cặp từ liền nhau không nối qua dấu ":" hay "·". Giữ + và # để "c++", "c#" không bị rút
// thành "c"; từ có dấu chấm giữ cả bản viết liền: "node.js" → parts node, js; joined nodejs.
function segments(text: string): Word[][] {
  return fold(text)
    .split(/[,:;!?()[\]{}"“”'·|…–—]+/u)
    .map((seg) =>
      seg.split(/[^\p{L}\p{N}+#.]+/u).flatMap((w) => {
        const parts = w.split('.').filter((p) => /[\p{L}\p{N}]/u.test(p));
        return parts.length ? [{ joined: parts.join(''), parts }] : [];
      }),
    )
    .filter((seg) => seg.length);
}

// Hư từ: bỏ qua khi ghép cặp, để "dữ liệu & giải thuật" và "dữ liệu và giải thuật" cùng ra cặp "lieu_giai".
const FUNCTION_WORDS = 'va voi cua cac nhung la mot trong cho tu den de the a an and or for with to in of from on';
const FUNCTION = new Set(FUNCTION_WORDS.split(' '));

// Từ đệm và từ chỉ việc học: không bắt buộc khớp, chỉ cộng ít điểm. Bắt buộc thì "học docker" bỏ sót khoá Docker
// (tiêu đề không có chữ "học"); bỏ hẳn thì "react cho người mới" không xếp được khoá cho người mới lên trước.
const OPTIONAL = new Set(`${FUNCTION_WORDS} khoa hoc nguoi moi co ban bat dau nhap mon`.split(' '));

const pairs = (words: string[]) => {
  const content = words.filter((w) => !FUNCTION.has(w));
  return content.slice(1).map((w, i) => `${content[i]}_${w}`);
};

// Tiếng Việt dùng dấu cách ngăn âm tiết chứ không ngăn từ, nên ngoài từng từ còn giữ cặp từ liền nhau ("hoc_may")
// ở trường riêng PAIRS: cặp liền nhau là dấu hiệu rẻ nhất cho biết "học" và "máy" đi cùng nhau thành một từ.
// Tách trường để từ đang gõ dở ("rea") chỉ khớp tiền tố với từ, không khớp cả cặp "react_native".
const PAIRS = 'pairs';
export function tokenize(text: string, field?: string): string[] {
  return segments(text).flatMap((seg) =>
    field === PAIRS
      ? pairs(seg.map((w) => w.joined))
      : seg.flatMap((w) => (w.parts.length > 1 ? [...w.parts, w.joined] : w.parts)),
  );
}

type Concept = { variants: string[][] };

// Cụm → khái niệm. Mở rộng lúc tìm chứ không lúc lập chỉ mục, để sửa từ điển không phải dựng lại chỉ mục và
// một cụm nhiều từ không phải nhét vào chỉ mục như một từ.
const PHRASES = new Map<string, Concept>();
let LONGEST = 1;
for (const line of IT_CONCEPTS.split('\n')) {
  if (!line.trim()) continue;
  const concept: Concept = { variants: [] };
  for (const raw of line.split('|')) {
    const words = segments(raw.trim().replace(/^\?/, '')).flat().map((w) => w.joined);
    const key = words.join(' ');
    if (PHRASES.has(key)) throw new Error(`Từ điển khái niệm trùng cách gọi "${key}"`);
    PHRASES.set(key, concept);
    LONGEST = Math.max(LONGEST, words.length);
    if (!raw.trim().startsWith('?')) concept.variants.push(words);
  }
}

// Từ ngắn hơn 4 ký tự không sửa lỗi: "go" sửa 1 ký tự là ra hàng trăm từ. Từ ≥ 5 ký tự cho 2 lỗi để bắt gõ đảo chữ
// ("pyhton"), vì Levenshtein tính đảo hai ký tự là 2 bước.
const typoBudget = (term: string) => (term.length < 4 ? false : term.length < 5 ? 1 : 2);

// Cách gọi khác lấy từ từ điển phải khớp đúng nguyên văn, cụm nhiều từ phải đứng liền nhau (khớp mọi cặp liền
// nhau), để "cơ sở dữ liệu" không ăn vào khoá có "cơ", "sở", "dữ liệu" nằm rải rác.
const EXACT = { prefix: false, fuzzy: false } as const;
const ON_PAIRS = { ...EXACT, fields: [PAIRS] };
const variantQuery = (words: string[]): Query => {
  const p = pairs(words);
  if (p.length) return { ...ON_PAIRS, combineWith: 'AND', queries: p };
  return { ...EXACT, combineWith: 'OR', queries: [words.find((w) => !FUNCTION.has(w)) ?? words[0]] };
};

// Một ý trong câu tìm: các cách khớp thay thế nhau (từ đã gõ, các cách gọi khác của cùng khái niệm).
type Clause = Query[];
const anyOf = (c: Clause): Query => (c.length === 1 ? c[0] : { combineWith: 'OR', queries: c });

// required: ý nào cũng phải khớp. optional: chỉ cộng điểm (từ đệm, cặp từ liền nhau).
export function plan(q: string): { required: Clause[]; optional: Query[] } {
  const required: Clause[] = [];
  const soft: Clause[] = [];
  const filler: string[] = [];
  const adjacent: string[] = [];
  for (const words of segments(q).map((seg) => seg.map((w) => w.joined))) {
    adjacent.push(...pairs(words));
    for (let i = 0; i < words.length; ) {
      let len = Math.min(LONGEST, words.length - i);
      while (len > 0 && !PHRASES.has(words.slice(i, i + len).join(' '))) len--;
      if (!len) {
        if (OPTIONAL.has(words[i])) filler.push(words[i]);
        else required.push([words[i]]);
        i++;
        continue;
      }
      const typed = words.slice(i, i + len);
      // Gõ trọn một cụm trong từ điển thì mọi từ của cụm đều có nghĩa: "khoa học dữ liệu" cần cả "khoa học".
      const core = typed.every((w) => OPTIONAL.has(w)) ? [] : typed.filter((w) => !FUNCTION.has(w));
      const others = PHRASES.get(typed.join(' '))!.variants.filter((v) => v.join(' ') !== typed.join(' '));
      // Đã khớp từ điển tức là gõ đúng: không sửa lỗi, kẻo "pentest" thành "pytest", "mongo" thành "mong".
      const clause: Clause = [
        { combineWith: 'AND', fuzzy: false, queries: core.length ? core : typed },
        ...others.map(variantQuery),
      ];
      // "cho người mới" toàn từ đệm: vẫn mở rộng sang "beginner" nhưng chỉ để cộng điểm như từ đệm.
      (core.length ? required : soft).push(clause);
      i += len;
    }
  }
  const pairBoost: Query = { ...ON_PAIRS, combineWith: 'OR', queries: adjacent };
  return required.length
    ? { required, optional: [...soft.map(anyOf), ...filler, pairBoost] }
    : { required: [...soft, ...filler.map((w) => [w])], optional: [pairBoost] };
}

const add = (m: Map<unknown, number>, id: unknown, s: number) => m.set(id, (m.get(id) ?? 0) + s);

// Chỉ mục đảo của MiniSearch là radix tree (Trie nén) nên từ gõ vào được tìm theo tiền tố: gõ dở "kube" đã ra
// Kubernetes. Sửa lỗi chính tả chỉ chạy khi khớp đúng không ra gì, để "react" không kéo theo khoá có chữ "reach".
export function searchAll<T>(index: MiniSearch<T>, q: string, filter?: SearchOptions['filter']) {
  const { required, optional } = plan(q);
  if (!required.length) return [];
  for (const fuzzy of [false, typoBudget] as const) {
    const opts = { prefix: true, fuzzy };
    const hits = index.search({ combineWith: 'AND', queries: required.map(anyOf) }, { ...opts, filter });
    if (!hits.length) continue;
    const ids = new Set(hits.map((h) => h.id));
    const only = { filter: (r: { id: unknown }) => ids.has(r.id) };
    // Tự chấm thay vì dùng điểm của lượt khớp: MiniSearch nhân điểm với số từ khớp, nên khoá có cả "Docker" lẫn
    // "container" (hai cách gọi một thứ) hay khớp thêm từ đệm "học" sẽ vượt khoá có "Docker" ngay tiêu đề.
    // Mỗi ý chỉ lấy cách khớp tốt nhất; từ đệm và cặp liền nhau cộng thêm điểm thưởng.
    const score = new Map<unknown, number>();
    for (const clause of required) {
      const best = new Map<unknown, number>();
      for (const branch of clause) {
        for (const h of index.search(branch, { ...opts, ...only })) best.set(h.id, Math.max(best.get(h.id) ?? 0, h.score));
      }
      for (const [id, s] of best) add(score, id, s);
    }
    const boostTerm = (t: string) => (OPTIONAL.has(t) ? 0.3 : 1);
    for (const h of index.search({ combineWith: 'OR', queries: optional }, { prefix: true, fuzzy: false, boostTerm, ...only })) {
      add(score, h.id, h.score);
    }
    for (const h of hits) h.score = score.get(h.id) ?? 0;
    return hits.sort((a, b) => b.score - a.score);
  }
  return [];
}

export type CourseDoc = { id: string; title: string; subtitle: string; topics: string; category: string };
export type TopicDoc = { id: string; slug: string; name: string; courseCount: number };
export type TopicHit = { id: string; slug: string; name: string };

// Trường PAIRS ghép từ mọi trường chữ, ngăn bằng dấu câu để cặp không nối qua ranh giới trường. Câu tìm đã được
// plan() tách sẵn thành từng từ nên MiniSearch không tách lại; mặc định chỉ tìm trên trường từ đơn.
// Dựng theo đợt 200 tài liệu, nhường event loop giữa các đợt: 10.000 khoá dựng ~1,2s nhưng mỗi lần chặn chỉ ~35ms.
async function buildIndex<T>(docs: T[], fields: string[], extra: Partial<Options<T>>) {
  const index = new MiniSearch<T>({
    ...extra,
    fields: [...fields, PAIRS],
    extractField: (doc, f) => {
      const d = doc as Record<string, unknown>;
      return f === PAIRS ? fields.map((x) => d[x]).join(' · ') : d[f];
    },
    tokenize,
    searchOptions: { ...extra.searchOptions, tokenize: (term) => [term], fields },
  });
  await index.addAllAsync(docs, { chunkSize: 200 });
  return index;
}

// Danh mục trọng số thấp: "cơ sở dữ liệu" mới ra khoá PostgreSQL/MySQL, vốn chỉ có cụm này ở tên danh mục.
export const courseIndex = (docs: CourseDoc[]) =>
  buildIndex(docs, ['title', 'subtitle', 'topics', 'category'], {
    searchOptions: { boost: { title: 3, topics: 2, category: 0.5 } },
  });

// Khớp ngang nhau thì topic nhiều khoá lên trước: gõ "pyt" mong ra Python trước pytest.
export const topicIndex = (docs: TopicDoc[]) =>
  buildIndex(docs, ['name'], {
    storeFields: ['slug', 'name', 'courseCount'],
    searchOptions: { boostDocument: (_id, _term, stored) => 1 + Math.log1p((stored?.courseCount as number) ?? 0) / 4 },
  });

type Indexes = { courses: MiniSearch<CourseDoc>; topics: MiniSearch<TopicDoc> };

// Giữ chỉ mục trong RAM, dựng lại khi dấu vết dữ liệu đổi. Mọi đường ghi khoá (duyệt, gỡ, sửa tiêu đề/topic)
// đều chạm updatedAt hoặc đổi số khoá published, nên không cần hook ở từng service và khoá vừa sửa tìm được ngay.
// Giới hạn: mỗi lượt tìm tốn 1 truy vấn đếm; dữ liệu lớn thì đổi sang phát sự kiện qua RabbitMQ.
@Injectable()
export class SearchIndexService {
  private current?: { sig: string; built: Promise<Indexes> };

  constructor(private readonly prisma: PrismaService) {}

  async courseIds(q: string): Promise<string[]> {
    const { courses } = await this.indexes();
    return searchAll(courses, q).map((h) => h.id as string);
  }

  async topics(q: string, limit: number, withCourses = false): Promise<TopicHit[]> {
    const { topics } = await this.indexes();
    const hits = searchAll(topics, q, withCourses ? (h) => (h.courseCount as number) > 0 : undefined);
    return hits.slice(0, limit).map((h) => ({ id: h.id as string, slug: h.slug as string, name: h.name as string }));
  }

  private async indexes(): Promise<Indexes> {
    const [row] = await this.prisma.$queryRaw<{ sig: string }[]>`
      SELECT concat_ws('|',
        (SELECT count(*) FROM courses WHERE status = 'published'),
        (SELECT max("updatedAt") FROM courses WHERE status = 'published'),
        (SELECT count(*) FROM topics)) AS sig`;
    if (this.current?.sig !== row.sig) {
      const built = this.build();
      this.current = { sig: row.sig, built };
      // Lỗi tạm thời (mất kết nối DB) không được kẹt lại tới lần đổi dữ liệu sau.
      built.catch(() => {
        if (this.current?.built === built) this.current = undefined;
      });
    }
    return this.current.built;
  }

  private async build(): Promise<Indexes> {
    const [courses, topics] = await Promise.all([
      this.prisma.course.findMany({
        where: { status: 'published' },
        select: {
          id: true,
          title: true,
          subtitle: true,
          topics: { select: { topic: { select: { name: true } } } },
          category: { select: { name: true, parent: { select: { name: true } } } },
        },
      }),
      this.prisma.topic.findMany({
        select: {
          id: true,
          slug: true,
          name: true,
          _count: { select: { courses: { where: { course: { status: 'published' } } } } },
        },
      }),
    ]);
    const [courseIdx, topicIdx] = await Promise.all([
      courseIndex(
        courses.map((c) => ({
          id: c.id,
          title: c.title,
          subtitle: c.subtitle ?? '',
          topics: c.topics.map((t) => t.topic.name).join(' · '),
          category: [c.category?.name, c.category?.parent?.name].filter(Boolean).join(' · '),
        })),
      ),
      topicIndex(topics.map((t) => ({ id: t.id, slug: t.slug, name: t.name, courseCount: t._count.courses }))),
    ]);
    return { courses: courseIdx, topics: topicIdx };
  }
}

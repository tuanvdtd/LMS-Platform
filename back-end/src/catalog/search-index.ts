import { Injectable } from '@nestjs/common';
import MiniSearch, { type SearchOptions } from 'minisearch';
import { PrismaService } from '../infra/prisma.service.js';

// "hoc may" khớp "Học máy". Đ không tách được bằng NFD nên thay tay.
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
}

// Gộp dấu trước khi tách: bộ gõ macOS gửi chữ dạng tổ hợp, tách trước sẽ cắt "học" làm đôi ở dấu.
// Giữ + và # để "c++", "c#" không bị rút thành "c". Từ có dấu chấm thêm bản viết liền: "node.js" → node, js, nodejs.
export function tokenize(text: string): string[] {
  return fold(text)
    .split(/[^\p{L}\p{N}+#.]+/u)
    .flatMap((word) => {
      const parts = word.split('.').filter((p) => /[\p{L}\p{N}]/u.test(p));
      return parts.length > 1 ? [...parts, parts.join('')] : parts;
    });
}

// Từ đệm và từ chỉ việc học: không bắt buộc khớp, chỉ cộng ít điểm. Bắt buộc thì "học docker" bỏ sót khoá Docker
// (tiêu đề không có chữ "học"); bỏ hẳn thì "react cho người mới" không xếp được khoá cho người mới lên trước.
const OPTIONAL = new Set(
  (
    'khoa hoc cho va voi cua cac nhung la tu den de mot trong nguoi moi co ban bat dau nhap mon ' +
    'the a an and or for with to in of from on'
  ).split(' '),
);

// Từ ngắn hơn 4 ký tự không sửa lỗi: "go" sửa 1 ký tự là ra hàng trăm từ. Từ ≥ 5 ký tự cho 2 lỗi để bắt gõ đảo chữ
// ("pyhton"), vì Levenshtein tính đảo hai ký tự là 2 bước.
const typoBudget = (term: string) => (term.length < 4 ? false : term.length < 5 ? 1 : 2);

// Chỉ mục đảo của MiniSearch là radix tree (Trie nén) nên mọi từ đều tìm theo tiền tố: gõ dở "kube" đã ra Kubernetes.
// Sửa lỗi chính tả chỉ chạy khi khớp đúng không ra gì, để "react" không kéo theo khoá có chữ "reach".
export function searchAll<T>(index: MiniSearch<T>, q: string, filter?: SearchOptions['filter']) {
  const terms = [...new Set(tokenize(q))];
  const must = terms.filter((t) => !OPTIONAL.has(t));
  const required = (must.length ? must : terms).join(' ');
  for (const fuzzy of [false, typoBudget] as const) {
    const hits = index.search(required, { prefix: true, fuzzy, combineWith: 'AND', filter });
    if (!hits.length) continue;
    if (must.length === terms.length || !must.length) return hits;
    const ids = new Set(hits.map((h) => h.id));
    return index.search(terms.join(' '), {
      prefix: true,
      fuzzy,
      combineWith: 'OR',
      boostTerm: (t) => (OPTIONAL.has(t) ? 0.3 : 1),
      filter: (r) => ids.has(r.id),
    });
  }
  return [];
}

export type CourseDoc = { id: string; title: string; subtitle: string; topics: string };
export type TopicDoc = { id: string; slug: string; name: string; courseCount: number };
export type TopicHit = { id: string; slug: string; name: string };

export function courseIndex(docs: CourseDoc[]) {
  const index = new MiniSearch<CourseDoc>({
    fields: ['title', 'subtitle', 'topics'],
    tokenize,
    searchOptions: { boost: { title: 3, topics: 2 } },
  });
  index.addAll(docs);
  return index;
}

// Khớp ngang nhau thì topic nhiều khoá lên trước: gõ "pyt" mong ra Python trước pytest.
export function topicIndex(docs: TopicDoc[]) {
  const index = new MiniSearch<TopicDoc>({
    fields: ['name'],
    storeFields: ['slug', 'name', 'courseCount'],
    tokenize,
    searchOptions: { boostDocument: (_id, _term, stored) => 1 + Math.log1p((stored?.courseCount as number) ?? 0) / 4 },
  });
  index.addAll(docs);
  return index;
}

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
        select: { id: true, title: true, subtitle: true, topics: { select: { topic: { select: { name: true } } } } },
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
    return {
      courses: courseIndex(
        courses.map((c) => ({
          id: c.id,
          title: c.title,
          subtitle: c.subtitle ?? '',
          topics: c.topics.map((t) => t.topic.name).join(' · '),
        })),
      ),
      topics: topicIndex(topics.map((t) => ({ id: t.id, slug: t.slug, name: t.name, courseCount: t._count.courses }))),
    };
  }
}

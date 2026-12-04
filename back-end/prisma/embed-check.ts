// Đo chất lượng gợi ý "khoá có nội dung tương tự" trên embedding đang có trong DB. CHỈ ĐỌC DB, không gọi Gemini
// (embedding do app đang chạy tạo). Tham số: số khoá ví dụ in ra (mặc định 6).
//
// "Liên quan thật" lấy xấp xỉ từ nhãn giảng viên tự gắn: cùng danh mục con hoặc chung ít nhất một topic.
// Mỗi cách lọc giữ tối đa 8 láng giềng qua lọc. Precision = tỉ lệ gợi ý trúng; recall = số trúng / min(8, số liên quan thật).
import prismaPkg from '@prisma/client';
import { MIN_Z } from '../src/catalog/course-embedding.ts';

const { PrismaClient } = prismaPkg;
type Nb = { b: string; s: number; z: number };

async function main() {
  const prisma = new PrismaClient();
  try {
    const courses = await prisma.course.findMany({
      where: { status: 'published' },
      select: { id: true, title: true, categoryId: true, topics: { select: { topicId: true } } },
    });
    const pairs = await prisma.$queryRaw<{ a: string; b: string; s: number }[]>`
      SELECT a.id AS a, b.id AS b, (1 - (a.embedding <=> b.embedding))::float8 AS s
      FROM courses a, courses b
      WHERE a.id <> b.id AND a.status = 'published' AND b.status = 'published'
        AND a.embedding IS NOT NULL AND b.embedding IS NOT NULL`;
    const missing = courses.length - new Set(pairs.map((p) => p.a)).size;
    console.log(`Khoá published: ${courses.length}, chưa có embedding: ${missing}. MIN_Z hiện tại = ${MIN_Z}\n`);

    const byId = new Map(courses.map((c) => [c.id, c]));
    const related = (x: string, y: string) => {
      const a = byId.get(x)!;
      const b = byId.get(y)!;
      return (!!a.categoryId && a.categoryId === b.categoryId) || a.topics.some((t) => b.topics.some((u) => u.topicId === t.topicId));
    };
    // Láng giềng của từng khoá, giống nhất trước, kèm z-score trên phân bố của chính khoá nguồn (như API).
    const nbs = new Map<string, Nb[]>();
    for (const p of pairs) nbs.set(p.a, [...(nbs.get(p.a) ?? []), { b: p.b, s: p.s, z: 0 }]);
    for (const list of nbs.values()) {
      const m = list.reduce((t, r) => t + r.s, 0) / list.length;
      const sd = Math.sqrt(list.reduce((t, r) => t + (r.s - m) ** 2, 0) / list.length);
      for (const r of list) r.z = sd > 0 ? (r.s - m) / sd : 0;
      list.sort((x, y) => y.s - x.s);
    }

    const evalRule = (name: string, keep: (r: Nb) => boolean) => {
      let shown = 0, hit = 0, recall = 0, withRel = 0, empty = 0;
      for (const [a, list] of nbs) {
        const picks = list.filter(keep).slice(0, 8);
        const h = picks.filter((r) => related(a, r.b)).length;
        const total = list.filter((r) => related(a, r.b)).length;
        shown += picks.length;
        hit += h;
        if (!picks.length) empty++;
        if (total) (recall += h / Math.min(8, total)), withRel++;
      }
      const pct = (x: number) => `${(100 * x).toFixed(1)}%`.padStart(6);
      console.log(
        `${name.padEnd(22)} precision ${pct(shown ? hit / shown : 0)}  recall ${pct(withRel ? recall / withRel : 0)}  TB hiện ${(shown / nbs.size).toFixed(1)}  rỗng ${empty}`,
      );
    };
    evalRule('không lọc (top 8)', () => true);
    for (const t of [0.8, 0.82, 0.84]) evalRule(`cosine ≥ ${t}`, (r) => r.s >= t);
    for (const k of [1, MIN_Z, 2, 2.5]) evalRule(`z ≥ ${k}${k === MIN_Z ? ' (đang dùng)' : ''}`, (r) => r.z >= k);

    const n = Number(process.argv[2]) || 6;
    const sample = [...nbs.keys()].sort(() => Math.random() - 0.5).slice(0, n);
    console.log(`\nVí dụ (✓ = qua MIN_Z, * = liên quan theo nhãn):`);
    for (const a of sample) {
      console.log(byId.get(a)!.title);
      for (const r of nbs.get(a)!.slice(0, 6)) {
        console.log(`  ${r.s.toFixed(3)}  z ${r.z.toFixed(2).padStart(5)} ${r.z >= MIN_Z ? '✓' : '·'}${related(a, r.b) ? '*' : ' '} ${byId.get(r.b)!.title}`);
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

void main();

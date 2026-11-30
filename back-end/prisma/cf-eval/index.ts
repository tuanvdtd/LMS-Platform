// back-end/prisma/cf-eval/index.ts
// Đo gợi ý "khoá hay được học cùng" trên danh mục khoá thật. CHỈ ĐỌC DB; học viên và ghi danh sinh trong bộ nhớ.
// --csv <thư mục>: xuất dữ liệu train + độ giống (λ=0, không cắt top-K) để đối chiếu với SAR của Microsoft Recommenders.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import prismaPkg from '@prisma/client';
import { computeSimilarity } from '../../src/catalog/course-similarity.ts';
import { type CfCatalog, KS, runCfEval, SEED } from './simulate.ts';

const { PrismaClient } = prismaPkg;
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
const log = (s = '') => console.log(s);

async function main() {
  const csvDir = process.argv.includes('--csv') ? process.argv[process.argv.indexOf('--csv') + 1] : undefined;
  const prisma = new PrismaClient();
  try {
    const [courseRows, topicRows, occRows] = await Promise.all([
      prisma.course.findMany({
        where: { status: 'published' },
        orderBy: { id: 'asc' },
        select: { id: true, topics: { orderBy: { isPrimary: 'desc' }, take: 1, select: { topicId: true } } },
      }),
      prisma.topic.findMany({ select: { id: true, prerequisites: { select: { id: true } } } }),
      prisma.occupationTopic.findMany({ orderBy: [{ occupation: 'asc' }, { position: 'asc' }], select: { occupation: true, topicId: true } }),
    ]);
    const byOcc = new Map<string, string[]>();
    for (const r of occRows) byOcc.set(r.occupation, [...(byOcc.get(r.occupation) ?? []), r.topicId]);
    const catalog: CfCatalog = {
      // Khoá chưa gắn topic không nằm trên lộ trình nào, chỉ xuất hiện qua ghi danh ngẫu nhiên.
      courses: courseRows.map((c) => ({ id: c.id, topicId: c.topics[0]?.topicId ?? `none:${c.id}` })),
      prereqs: new Map(topicRows.filter((t) => t.prerequisites.length).map((t) => [t.id, t.prerequisites.map((p) => p.id)])),
      occupations: [...byOcc.values()].filter((ids) => ids.length >= 2),
    };
    if (!catalog.occupations.length) throw new Error('Chưa có nghề nào đủ 2 topic trong occupation_topics');
    const r = runCfEval(catalog);

    log(`# Gợi ý "khoá hay được học cùng" (seed ${SEED})`);
    log();
    log(`- Dữ liệu MÔ PHỎNG: chỉ chứng minh thuật toán tìm lại được quy luật đã cài trong bộ sinh.`);
    log(`- Khoá đã xuất bản: ${catalog.courses.length}; nghề: ${catalog.occupations.length}`);
    log(`- Học viên giả lập: ${r.learners}, ghi danh: ${r.enrollments}, được đánh giá (≥ 2 khoá): ${r.evaluated}`);
    log();
    const head = ['Cấu hình', ...KS.flatMap((k) => [`P@${k}`, `R@${k}`, `NDCG@${k}`]), 'Coverage', 'Novelty', 'Có gợi ý'];
    log(`| ${head.join(' | ')} |`);
    log(`| ${head.map(() => '---').join(' | ')} |`);
    const sorted = [...r.results].sort((a, b) => b.m.ndcg[5] - a.m.ndcg[5]);
    for (const x of sorted) {
      const name = x === r.chosen ? `**${x.name}** (chọn)` : x.name;
      const cells = KS.flatMap((k) => [pct(x.m.p[k]), pct(x.m.r[k]), x.m.ndcg[k].toFixed(3)]);
      log(`| ${[name, ...cells, pct(x.m.coverage), x.m.novelty.toFixed(2), pct(x.m.served)].join(' | ')} |`);
    }
    log();
    log(`Cấu hình chọn: ${JSON.stringify(r.chosen.opts)}`);

    if (csvDir) {
      mkdirSync(csvDir, { recursive: true });
      writeFileSync(join(csvDir, 'train.csv'), ['userId,courseId,ts', ...r.train.map((e) => `${e.userId},${e.courseId},${e.at}`)].join('\n'));
      for (const measure of ['cosine', 'jaccard'] as const) {
        const rows = computeSimilarity(r.train, { measure, tau: r.chosen.opts!.tau, lambda: 0, topK: Infinity });
        writeFileSync(join(csvDir, `ours_${measure}.csv`), ['courseId,similarId,score', ...rows.map((x) => `${x.courseId},${x.similarId},${x.score}`)].join('\n'));
      }
      log(`Đã xuất CSV vào ${csvDir} (τ=${r.chosen.opts!.tau}).`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});

// back-end/prisma/seed-learners/index.ts
// seed: ghi học viên giả lập theo lộ trình (ghi danh + đơn + tiến độ), chồng lên dữ liệu seed-demo, không đụng dữ liệu cũ.
// clean: xoá riêng học viên giả lập. report: chỉ đọc, đo độ nhiễu gợi ý "hay học cùng" trên ghi danh thật trong DB.
import prismaPkg from '@prisma/client';
import type { PrismaClient } from '@prisma/client';
import { loadCfCatalog } from '../cf-eval/catalog.ts';
import { LEARNERS } from '../cf-eval/simulate.ts';
import { planOrders, planProgress, writeActivity } from '../seed-demo/activity.ts';
import { DAY, HOUR, mulberry32 } from '../seed-demo/rng.ts';
import { writeUsers } from '../seed-demo/users.ts';
import { purgeSessions } from '../purge-sessions.ts';
import { measureNoise } from './measure.ts';
import { LEARNER_DOMAIN, planLearners, type LearnerCourse } from './plan.ts';

const { PrismaClient: Client } = prismaPkg;
const SEED = 20261130;
const L = `SELECT id FROM "user" WHERE email LIKE '%@${LEARNER_DOMAIN}'`;
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
type Tx = Parameters<Parameters<PrismaClient['$transaction']>[0]>[0];

const recount = (db: PrismaClient | Tx, courseIds: string[]) =>
  db.$executeRawUnsafe(
    `UPDATE courses c SET "enrollmentCount" = (SELECT COUNT(*) FROM enrollments e WHERE e."courseId" = c.id AND e."userId" <> c."instructorId") WHERE c.id = ANY($1::uuid[])`,
    courseIds,
  );

async function clean(prisma: PrismaClient) {
  await purgeSessions(prisma, L);
  const n = await prisma.$transaction(
    async (tx) => {
      const touched = await tx.$queryRawUnsafe<{ id: string }[]>(`DELETE FROM enrollments WHERE "userId" IN (${L}) RETURNING "courseId" AS id`);
      await tx.$executeRawUnsafe(`DELETE FROM orders WHERE "userId" IN (${L})`); // order_items xoá theo cascade
      const users = await tx.$executeRawUnsafe(`DELETE FROM "user" WHERE id IN (${L})`);
      await recount(tx, [...new Set(touched.map((t) => t.id))]);
      return users;
    },
    { timeout: 120_000 },
  );
  console.log(n ? `Đã xoá ${n} học viên giả lập.` : 'Không có học viên giả lập để xoá.');
}

async function seed(prisma: PrismaClient) {
  await clean(prisma);
  const now = new Date();
  // Khoá xuất bản chưa tới 1 ngày không có chỗ cho ngày ghi danh hợp lệ.
  const { catalog, occupationNames } = await loadCfCatalog(prisma, { publishedBefore: new Date(now.getTime() - DAY) });
  const rows = await prisma.course.findMany({
    where: { id: { in: catalog.courses.map((c) => c.id) } },
    select: {
      id: true, instructorId: true, priceAmount: true, publishedAt: true,
      sections: {
        orderBy: { position: 'asc' },
        select: { items: { where: { isPublished: true }, orderBy: { position: 'asc' }, select: { id: true, durationSec: true } } },
      },
    },
  });
  const courses = new Map<string, LearnerCourse>(
    rows.map((c) => [
      c.id,
      { id: c.id, instructorId: c.instructorId, priceAmount: c.priceAmount, publishedAt: c.publishedAt!, items: c.sections.flatMap((s) => s.items) },
    ]),
  );
  const share = await prisma.platformSetting.findUniqueOrThrow({ where: { key: 'revenue_share_pct' } });

  const rng = mulberry32(SEED);
  const plan = planLearners({ catalog, occupationNames, courses, now, n: LEARNERS }, rng);
  const written = await writeUsers(
    prisma,
    plan.users.map((u) => u.user),
    { rng, now, instructorEmails: new Set(), topicIdBySlug: new Map(), occupationTopicIds: new Map() },
  );
  const idOf = new Map(plan.users.map((u) => [u.key, written.get(u.user.email)!.id]));
  for (const e of plan.enrollments) e.userId = idOf.get(e.userId)!;

  const { orders, orderItems } = planOrders([...idOf.values()].map((id) => ({ id })), plan.enrollments, rng, Number(share.value));
  const { progress } = planProgress(plan.enrollments, rng, new Date(now.getTime() - HOUR));
  await writeActivity(prisma, { orders, orderItems, enrollments: plan.enrollments, progress, reviews: [], attempts: [], submissions: [] });
  await recount(prisma, [...courses.keys()]);

  const [bad] = await prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT COUNT(*)::int AS n FROM order_items i JOIN orders o ON o.id = i."orderId"
    WHERE o."userId" IN (${L}) AND i."platformFeeAmount" + i."instructorEarnAmount" <> i."unitPriceAmount"`);
  if (bad.n) throw new Error(`${bad.n} dòng đơn chia tiền sai`);
  console.log(`✓ ${plan.users.length} học viên, ${plan.enrollments.length} ghi danh, ${orders.length} đơn, ${progress.length} bài đã học`);
  console.log('Khởi động lại API để tính lại bảng khoá hay được học cùng.');
}

async function report(prisma: PrismaClient) {
  const [enrollments, courses, topics] = await Promise.all([
    prisma.enrollment.findMany({
      where: { course: { status: 'published' } },
      // Hai khoá cùng một đơn gộp có cùng giờ ghi danh → phá hoà bằng id cho kết quả cố định.
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { userId: true, courseId: true, createdAt: true },
    }),
    prisma.course.findMany({ where: { status: 'published' }, select: { id: true, topics: { select: { topicId: true } } } }),
    prisma.topic.findMany({ select: { id: true, prerequisites: { select: { id: true } } } }),
  ]);
  const m = measureNoise({
    enrollments: enrollments.map((e) => ({ userId: e.userId, courseId: e.courseId, at: e.createdAt.getTime() })),
    courseTopics: new Map(courses.map((c) => [c.id, c.topics.map((t) => t.topicId)])),
    prereqs: new Map(topics.filter((t) => t.prerequisites.length).map((t) => [t.id, t.prerequisites.map((p) => p.id)])),
  });
  console.log(`# Độ nhiễu gợi ý "hay học cùng" trên DB (${new Date().toISOString().slice(0, 10)})`);
  console.log(`- Khoá published: ${m.courses}; ghi danh: ${m.enrollments}; học viên: ${m.learners}; được đánh giá (≥ 2 khoá): ${m.evaluated}`);
  console.log(`- Cặp chung topic / tiên quyết: ngẫu nhiên ${pct(m.randomPairRelated)}, top-3 CF ${pct(m.top3Related)}`);
  console.log(`- HR@8 giữ lại khoá cuối: CF ${pct(m.hr8.cf)}, phổ biến nhất ${pct(m.hr8.popular)}, ngẫu nhiên ${pct(m.hr8.random)}`);
}

async function main() {
  const cmd = process.argv[2];
  if (cmd !== 'seed' && cmd !== 'clean' && cmd !== 'report') throw new Error('Dùng: index.ts seed | clean | report');
  if (process.env.NODE_ENV === 'production') throw new Error('Không chạy seed trên production');
  const prisma = new Client();
  try {
    if (cmd === 'clean') await clean(prisma);
    else if (cmd === 'report') await report(prisma);
    else {
      await seed(prisma);
      await report(prisma);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});

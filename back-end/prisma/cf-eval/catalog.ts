// back-end/prisma/cf-eval/catalog.ts
// Danh mục cho bộ sinh học viên theo lộ trình: khoá published + topic chính, đồ thị tiên quyết, topic của từng nghề.
import type { Occupation, PrismaClient } from '@prisma/client';
import type { CfCatalog } from './simulate.ts';

export async function loadCfCatalog(prisma: PrismaClient, opts: { publishedBefore?: Date } = {}) {
  const [courseRows, topicRows, occRows] = await Promise.all([
    prisma.course.findMany({
      where: { status: 'published', ...(opts.publishedBefore && { publishedAt: { lt: opts.publishedBefore } }) },
      orderBy: { id: 'asc' },
      select: { id: true, topics: { orderBy: { isPrimary: 'desc' }, take: 1, select: { topicId: true } } },
    }),
    prisma.topic.findMany({ select: { id: true, prerequisites: { select: { id: true } } } }),
    prisma.occupationTopic.findMany({ orderBy: [{ occupation: 'asc' }, { position: 'asc' }], select: { occupation: true, topicId: true } }),
  ]);
  const byOcc = new Map<Occupation, string[]>();
  for (const r of occRows) byOcc.set(r.occupation, [...(byOcc.get(r.occupation) ?? []), r.topicId]);
  const occ = [...byOcc].filter(([, ids]) => ids.length >= 2);
  if (!occ.length) throw new Error('Chưa có nghề nào đủ 2 topic trong occupation_topics');
  const catalog: CfCatalog = {
    // Khoá chưa gắn topic không nằm trên lộ trình nào, chỉ xuất hiện qua ghi danh ngẫu nhiên.
    courses: courseRows.map((c) => ({ id: c.id, topicId: c.topics[0]?.topicId ?? `none:${c.id}` })),
    prereqs: new Map(topicRows.filter((t) => t.prerequisites.length).map((t) => [t.id, t.prerequisites.map((p) => p.id)])),
    occupations: occ.map(([, ids]) => ids),
  };
  return { catalog, occupationNames: occ.map(([o]) => o) };
}

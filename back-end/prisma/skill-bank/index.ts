// pnpm seed:skills [slug] — nạp toàn bộ hoặc riêng một topic.
import { randomUUID } from 'node:crypto';
import prismaPkg from '@prisma/client';
import { DIFFICULTY_RATING } from '../../src/skills/skill-elo.ts';
import { SKILL_BANK } from './data/index.ts';
import { missingDomains, pendingQuestions } from './pending.ts';
import { SKILL_DOMAINS } from './types.ts';
import { validateBank } from './validate.ts';

const { PrismaClient } = prismaPkg;

async function main() {
  const [slugArg, ...rest] = process.argv.slice(2);
  if (rest.length || (slugArg !== undefined && !Object.hasOwn(SKILL_BANK, slugArg))) {
    throw new Error('Dùng pnpm seed:skills [slug] với một topic có trong ngân hàng');
  }
  const bank = slugArg ? { [slugArg]: SKILL_BANK[slugArg] } : SKILL_BANK;
  const errs = validateBank(bank, { strict: true, topics: slugArg ? [slugArg] : undefined });
  if (errs.length) throw new Error(`Ngân hàng câu chưa hợp lệ:\n- ${errs.join('\n- ')}`);
  const prisma = new PrismaClient();
  try {
    for (const [slug, questions] of Object.entries(bank)) {
      const topic = await prisma.topic.findUnique({ where: { slug }, select: { id: true } });
      if (!topic) throw new Error(`Không có topic ${slug}`);
      const names = SKILL_DOMAINS[slug] ?? [];
      await prisma.skillDomain.createMany({ data: names.map((name, position) => ({ topicId: topic.id, name, position })), skipDuplicates: true });
      const domains = await prisma.skillDomain.findMany({ where: { topicId: topic.id }, select: { id: true, name: true, position: true } });
      const domainId = new Map(domains.map((d) => [d.name, d.id]));
      for (const d of domains) {
        const position = names.indexOf(d.name);
        if (position >= 0 && position !== d.position) await prisma.skillDomain.update({ where: { id: d.id }, data: { position } });
      }
      const existing = await prisma.skillQuestion.findMany({ where: { topicId: topic.id }, select: { id: true, stem: true, domainId: true, archivedAt: true } });
      const { ids, unknown } = missingDomains(questions, existing);
      for (const [name, qs] of ids) {
        await prisma.skillQuestion.updateMany({ where: { id: { in: qs }, domainId: null }, data: { domainId: domainId.get(name)! } });
      }
      const labelled = [...ids.values()].flat().length;
      if (labelled) console.log(`✓ ${slug}: gắn domain cho ${labelled} câu`);
      if (unknown) console.log(`! ${slug}: ${unknown} câu chưa có domain, gắn ở trang Ngân hàng kỹ năng`);
      const pending = pendingQuestions(questions, existing);
      if (!pending.length) {
        console.log(`- ${slug}: không có câu mới`);
        continue;
      }
      const rows = pending.map((q) => ({ id: q.seedId ?? randomUUID(), q }));
      await prisma.$transaction([
        prisma.skillQuestion.createMany({
          data: rows.map(({ id, q }) => ({
            id, topicId: topic.id, type: q.type, stem: q.stem, difficulty: q.difficulty, rating: DIFFICULTY_RATING[q.difficulty],
            domainId: q.domain ? domainId.get(q.domain)! : null,
          })),
        }),
        prisma.skillQuestionOption.createMany({
          data: rows.flatMap(({ id, q }) =>
            q.options.map((o, position) => ({ questionId: id, content: o.content, isCorrect: !!o.correct, position })),
          ),
        }),
      ]);
      console.log(`✓ ${slug}: thêm ${rows.length} câu`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

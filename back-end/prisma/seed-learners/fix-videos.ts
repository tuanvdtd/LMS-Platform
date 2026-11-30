// back-end/prisma/seed-learners/fix-videos.ts
// Chạy một lần: bài giảng đang gắn asset video giả (clip thử vài giây, durationSec ghi số giả) chuyển sang video
// Node.js thật. Mốc giây đã xem / vị trí dừng / ghi chú co theo tỷ lệ thời lượng mới, nên % xem và biểu đồ bỏ ngang giữ hình dạng.
// Mặc định chỉ in số liệu; --apply mới ghi.
import prismaPkg from '@prisma/client';
import { MIN_VIDEO_BYTES } from '../seed-demo/validate.ts';

const { PrismaClient } = prismaPkg;
const TARGET_FILE = 'lesson-02-nodejs-and-npm.mp4';
const ITEMS = `SELECT i.id, i."courseId", i."durationSec" FROM curriculum_items i JOIN assets a ON a.id = i."videoAssetId"
  WHERE a.kind = 'video' AND a."sizeBytes" < ${MIN_VIDEO_BYTES}`;
const COUNTS = `SELECT (SELECT COUNT(*) FROM (${ITEMS}) x)::int AS items,
  (SELECT COUNT(DISTINCT x."courseId") FROM (${ITEMS}) x)::int AS courses,
  (SELECT COUNT(*) FROM video_watch_segments s WHERE s."itemId" IN (SELECT id FROM (${ITEMS}) x))::int AS segments,
  (SELECT COUNT(*) FROM item_progress p WHERE p."itemId" IN (SELECT id FROM (${ITEMS}) x))::int AS progress,
  (SELECT COUNT(*) FROM notes n WHERE n."itemId" IN (SELECT id FROM (${ITEMS}) x))::int AS notes`;

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Không chạy trên production');
  const apply = process.argv.includes('--apply');
  const prisma = new PrismaClient();
  try {
    const target = await prisma.asset.findFirst({
      where: { kind: 'video', status: 'ready', fileName: TARGET_FILE, sizeBytes: { gte: MIN_VIDEO_BYTES } },
      orderBy: { createdAt: 'asc' },
      select: { id: true, durationSec: true },
    });
    if (!target?.durationSec) throw new Error(`Không thấy video ${TARGET_FILE} ready có thời lượng`);
    const D = target.durationSec;
    const [before] = await prisma.$queryRawUnsafe<Record<string, number>[]>(COUNTS);
    const fixedIds = (await prisma.$queryRawUnsafe<{ id: string }[]>(`SELECT id FROM (${ITEMS}) x`)).map((r) => r.id);
    console.log(`Video đích ${target.id} (${D}s). Sẽ đổi:`, before);
    if (!apply) return console.log('Dry run — thêm --apply để ghi.');
    if (!before.items) return console.log('Không còn bài nào gắn video giả.');

    // D và target.id lấy từ DB (số nguyên / uuid) nên nội suy thẳng: CREATE TABLE AS không nhận tham số bind.
    await prisma.$transaction(
      async (tx) => {
        // Hệ số theo durationSec cũ của từng bài: mốc giây được sinh theo thời lượng bài, không theo asset.
        await tx.$executeRawUnsafe(`CREATE TEMP TABLE fix_items ON COMMIT DROP AS
          SELECT id, "courseId", CASE WHEN "durationSec" > 0 THEN ${D}::float8 / "durationSec" ELSE 1 END AS k FROM (${ITEMS}) x`);
        // FLOOR đầu / CEIL cuối để đoạn ngắn không co về rỗng (ràng buộc startSec < endSec).
        await tx.$executeRawUnsafe(`UPDATE video_watch_segments s SET
            "startSec" = LEAST(FLOOR(s."startSec" * f.k), ${D - 1})::int,
            "endSec" = LEAST(GREATEST(CEIL(s."endSec" * f.k), LEAST(FLOOR(s."startSec" * f.k), ${D - 1}) + 1), ${D})::int
          FROM fix_items f WHERE s."itemId" = f.id`);
        await tx.$executeRawUnsafe(`UPDATE item_progress p SET "lastPositionSec" = LEAST(ROUND(p."lastPositionSec" * f.k), ${D})::int
          FROM fix_items f WHERE p."itemId" = f.id`);
        await tx.$executeRawUnsafe(`UPDATE notes n SET "positionSec" = LEAST(ROUND(n."positionSec" * f.k), ${D})::int
          FROM fix_items f WHERE n."itemId" = f.id`);
        await tx.$executeRawUnsafe(`UPDATE curriculum_items i SET "videoAssetId" = '${target.id}'::uuid, "durationSec" = ${D}
          FROM fix_items f WHERE i.id = f.id`);
        // Cùng công thức tổng thời lượng của seed-demo: lecture đã xuất bản.
        await tx.$executeRawUnsafe(`UPDATE courses c SET "totalDurationSec" = (SELECT COALESCE(SUM(i."durationSec"), 0)
            FROM curriculum_items i WHERE i."courseId" = c.id AND i.type = 'lecture' AND i."isPublished")
          WHERE c.id IN (SELECT "courseId" FROM fix_items)`);
      },
      { timeout: 120_000 },
    );

    const [after] = await prisma.$queryRawUnsafe<Record<string, number>[]>(COUNTS);
    const [over] = await prisma.$queryRawUnsafe<{ n: number }[]>(
      `SELECT COUNT(*)::int AS n FROM video_watch_segments s JOIN curriculum_items i ON i.id = s."itemId"
       WHERE i.id = ANY($1::uuid[]) AND s."endSec" > i."durationSec"`,
      fixedIds,
    );
    console.log('Sau khi đổi:', after, `segment vượt thời lượng: ${over.n}`);
    if (after.items || over.n) throw new Error('Kiểm tra sau khi đổi không đạt');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});

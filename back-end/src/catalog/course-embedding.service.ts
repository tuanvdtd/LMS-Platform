// back-end/src/catalog/course-embedding.service.ts
import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { optionalEnv } from '../env.js';
import { PrismaService } from '../infra/prisma.service.js';
import {
  courseEmbeddingText,
  EMBED_BATCH,
  EMBED_MODEL,
  embeddingHash,
  embedRequestBody,
  MIN_Z,
  parseEmbeddings,
} from './course-embedding.js';

const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:batchEmbedContents`;

// Embedding là dữ liệu tính lại được từ nội dung khoá → không cần hàng đợi hay outbox: mỗi lượt đối soát
// tìm khoá có nội dung đổi (hash lệch) và tạo lại; lượt lỗi thì lượt sau bù.
// Máy dev và máy chủ dùng chung DB mà không khoá: hai máy cùng xử lý một khoá chỉ ghi trùng một kết quả.
@Injectable()
export class CourseEmbeddingService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CourseEmbeddingService.name);
  private readonly apiKey = optionalEnv('GEMINI_API_KEY');
  private running = false;

  constructor(private readonly prisma: PrismaService) {}

  onApplicationBootstrap() {
    if (process.env.NODE_ENV === 'test') return;
    if (!this.apiKey) {
      this.logger.warn('Thiếu GEMINI_API_KEY: không tạo embedding, mục "khoá có nội dung tương tự" sẽ rỗng');
      return;
    }
    // Không chặn khởi động; máy chủ hay tắt nên chạy ngay thay vì chờ lịch cron.
    void this.refresh();
  }

  // Mỗi giờ: khoá mới chậm vài chục phút mới có gợi ý cũng không sao, mà mỗi lượt đọc lại toàn bộ nội dung khoá
  // (~110 KB với 45 khoá) — 10 phút/lần tốn ~0,5 GB egress DB mỗi tháng chỉ để so hash.
  @Cron('0 * * * *')
  async refresh() {
    // Cron vẫn gọi vào đây khi thiếu key hoặc đang test; `running` chặn lượt khởi động chồng lượt cron.
    if (!this.apiKey || process.env.NODE_ENV === 'test' || this.running) return;
    this.running = true;
    try {
      const courses = await this.prisma.course.findMany({
        where: { status: 'published' },
        select: {
          id: true,
          title: true,
          subtitle: true,
          description: true,
          learningObjectives: true,
          embeddingHash: true,
          // Thứ tự cố định để hash không đổi giữa các lượt khi nội dung không đổi.
          topics: { select: { topic: { select: { name: true } } }, orderBy: [{ isPrimary: 'desc' }, { topic: { name: 'asc' } }] },
          sections: { select: { title: true }, orderBy: { position: 'asc' } },
        },
      });
      // embeddingHash khác NULL ⇔ đã có embedding (hai cột ghi cùng một câu UPDATE), nên không phải đọc cột vector.
      const todo = courses.flatMap((c) => {
        const text = courseEmbeddingText({ ...c, topics: c.topics.map((t) => t.topic) });
        const hash = embeddingHash(text);
        return hash === c.embeddingHash ? [] : [{ id: c.id, text, hash }];
      });
      for (let i = 0; i < todo.length; i += EMBED_BATCH) {
        const batch = todo.slice(i, i + EMBED_BATCH);
        const vectors = await this.embed(batch.map((b) => b.text));
        for (const [j, b] of batch.entries()) {
          // SQL thô: Prisma không ghi được kiểu vector; và không chạm updatedAt, thứ chỉ mục tìm kiếm dựa vào để dựng lại.
          await this.prisma.$executeRaw`
            UPDATE courses SET embedding = ${JSON.stringify(vectors[j])}::vector, "embeddingHash" = ${b.hash}
            WHERE id = ${b.id}::uuid`;
        }
      }
      if (todo.length) this.logger.log(`Đã tạo embedding cho ${todo.length} khoá`);
    } catch (e) {
      this.logger.error(`Không tạo được embedding khoá, thử lại lượt sau: ${String(e)}`);
    } finally {
      this.running = false;
    }
  }

  private async embed(texts: string[]): Promise<number[][]> {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': this.apiKey! },
      body: JSON.stringify(embedRequestBody(texts)),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return parseEmbeddings(await res.json(), texts.length);
  }

  // Khoá published có nội dung gần khoá nguồn nhất, chỉ lấy khoá nổi trội so với mọi khoá khác (z-score, xem MIN_Z).
  // Trung bình/độ lệch tính trên mọi khoá trước khi loại excludeIds, để lọc không phụ thuộc trang đang gọi.
  // Khoá nguồn chưa có embedding → rỗng.
  // ponytail: quét tuần tự mọi khoá (~100); vài nghìn khoá thì thêm index HNSW và tính sẵn thống kê mỗi khoá.
  async similarTo(sourceId: string, excludeIds: Iterable<string> = [], limit = 8): Promise<{ courseId: string; score: number }[]> {
    // Prisma chỉ bind được mảng thật, và bind thành text[] nên phải ép ::uuid[].
    const exclude = [...excludeIds];
    const rows = await this.prisma.$queryRaw<{ id: string; score: number }[]>`
      WITH n AS (
        SELECT c.id, 1 - (c.embedding <=> s.embedding) AS score
        FROM courses c, courses s
        WHERE s.id = ${sourceId}::uuid AND s.embedding IS NOT NULL
          AND c.status = 'published' AND c.embedding IS NOT NULL AND c.id <> s.id
      ), st AS (SELECT avg(score) AS m, stddev_pop(score) AS sd FROM n)
      SELECT n.id, n.score FROM n, st
      WHERE st.sd > 0 AND (n.score - st.m) / st.sd >= ${MIN_Z}::float8
        AND n.id <> ALL(${exclude}::uuid[])
      ORDER BY n.score DESC
      LIMIT ${limit}::int`;
    return rows.map((r) => ({ courseId: r.id, score: Number(r.score) }));
  }
}

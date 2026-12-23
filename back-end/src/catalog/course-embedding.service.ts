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

type Neighbor = { courseId: string; score: number; paid: boolean };
// Trần RAM khi danh mục lớn; trang chủ cần 16 khoá sau khi loại khoá học viên đã học, 50 còn dư.
const MAX_NEIGHBORS = 50;

// Embedding là dữ liệu tính lại được từ nội dung khoá → không cần hàng đợi hay outbox: mỗi lượt đối soát
// tìm khoá có nội dung đổi (hash lệch) và tạo lại; lượt lỗi thì lượt sau bù.
// Máy dev và máy chủ dùng chung DB mà không khoá: hai máy cùng xử lý một khoá chỉ ghi trùng một kết quả.
@Injectable()
export class CourseEmbeddingService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CourseEmbeddingService.name);
  private readonly apiKey = optionalEnv('GEMINI_API_KEY');
  private running = false;
  // Query vector chạy dưới 1 ms trong Postgres nhưng mỗi lượt qua mạng tới DB mất vài trăm ms,
  // nên láng giềng của mọi khoá được tính sẵn mỗi lượt refresh và giữ trong RAM.
  private neighbors: Promise<Map<string, Neighbor[]>> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  onApplicationBootstrap() {
    if (process.env.NODE_ENV === 'test') return;
    if (!this.apiKey) this.logger.warn('Thiếu GEMINI_API_KEY: không tạo embedding mới, chỉ dùng embedding đã có trong DB');
    // Không chặn khởi động; máy chủ hay tắt nên chạy ngay thay vì chờ lịch cron.
    void this.refresh();
  }

  // Mỗi giờ: khoá mới chậm vài chục phút mới có gợi ý cũng không sao, mà mỗi lượt đọc lại toàn bộ nội dung khoá
  // (~110 KB với 45 khoá) — 10 phút/lần tốn ~0,5 GB egress DB mỗi tháng chỉ để so hash.
  @Cron('0 * * * *')
  async refresh() {
    // `running` chặn lượt khởi động chồng lượt cron.
    if (process.env.NODE_ENV === 'test' || this.running) return;
    this.running = true;
    try {
      if (this.apiKey) await this.embedChanged();
    } catch (e) {
      this.logger.error(`Không tạo được embedding khoá, thử lại lượt sau: ${String(e)}`);
    }
    try {
      // Tính lại cả khi không có embedding mới: tập khoá published có thể đã đổi. Lỗi thì giữ bản cũ.
      const fresh = await this.loadNeighbors();
      this.neighbors = Promise.resolve(fresh);
    } catch (e) {
      this.logger.error(`Không tính được khoá có nội dung tương tự, giữ bản cũ: ${String(e)}`);
    } finally {
      this.running = false;
    }
  }

  private async embedChanged() {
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
      // SQL thô: Prisma không ghi được kiểu vector; và không chạm updatedAt, thứ chỉ mục tìm kiếm dựa vào để dựng lại.
      // Cả lô một câu: mỗi câu là một lượt qua mạng tới DB.
      await this.prisma.$executeRaw`
        UPDATE courses c SET embedding = v.e::vector, "embeddingHash" = v.h
        FROM unnest(${batch.map((b) => b.id)}::uuid[], ${vectors.map((v) => JSON.stringify(v))}::text[], ${batch.map((b) => b.hash)}::text[]) AS v(id, e, h)
        WHERE c.id = v.id`;
    }
    if (todo.length) this.logger.log(`Đã tạo embedding cho ${todo.length} khoá`);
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

  // Với mỗi khoá có embedding (kể cả khoá đã gỡ: học viên vẫn có thể vừa học nó), các khoá published nổi trội
  // so với mọi khoá khác (z-score trên phân bố độ giống của chính khoá nguồn, xem MIN_Z), giống nhất trước.
  // ponytail: so từng cặp (n²) trong DB, vài nghìn khoá thì chuyển sang top-k qua index HNSW rồi mới tính z.
  private async loadNeighbors(): Promise<Map<string, Neighbor[]>> {
    const rows = await this.prisma.$queryRaw<{ src: string; dst: string; score: number; paid: boolean }[]>`
      WITH p AS (
        SELECT s.id AS src, c.id AS dst, c."priceAmount" > 0 AS paid, 1 - (c.embedding <=> s.embedding) AS score
        FROM courses s JOIN courses c ON c.id <> s.id
        WHERE s.embedding IS NOT NULL AND c.status = 'published' AND c.embedding IS NOT NULL
      ), z AS (
        SELECT src, dst, paid, score, (score - avg(score) OVER w) / NULLIF(stddev_pop(score) OVER w, 0) AS z
        FROM p WINDOW w AS (PARTITION BY src)
      )
      SELECT src, dst, paid, score::float8 AS score FROM z WHERE z >= ${MIN_Z}::float8 ORDER BY src, score DESC`;
    const map = new Map<string, Neighbor[]>();
    for (const r of rows) {
      const list = map.get(r.src) ?? [];
      if (list.length < MAX_NEIGHBORS) list.push({ courseId: r.dst, score: Number(r.score), paid: r.paid });
      map.set(r.src, list);
    }
    return map;
  }

  // Lần đầu (hoặc lần nạp trước lỗi) mới chạm DB; lỗi thì xoá promise để lần gọi sau thử lại.
  private neighborMap() {
    return (this.neighbors ??= this.loadNeighbors().catch((e: unknown) => {
      this.neighbors = null;
      throw e;
    }));
  }

  // Láng giềng của khoá nguồn theo bản tính sẵn; khoá nguồn chưa có embedding → rỗng.
  // Bản tính sẵn cũ tối đa một lượt refresh: phía gọi phải lọc lại published khi lấy card.
  async similarTo(sourceId: string, excludeIds: Iterable<string> = [], limit = 8): Promise<Neighbor[]> {
    const exclude = new Set(excludeIds);
    const list = (await this.neighborMap()).get(sourceId) ?? [];
    return list.filter((n) => !exclude.has(n.courseId)).slice(0, limit);
  }
}

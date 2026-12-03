// back-end/src/catalog/course-embedding.ts
// Chỉ dùng node:crypto: script `pnpm embed:check` import file này trực tiếp bằng --experimental-strip-types.
import { createHash } from 'node:crypto';

export const EMBED_MODEL = 'gemini-embedding-001';
export const EMBED_DIM = 1536; // khớp cột courses.embedding vector(1536)
// Gói Free giới hạn token mỗi phút: 45 khoá đủ mô tả trong một lần gọi đã sát trần, lô quá to thì lần nào cũng 429.
// Lô nhỏ thì lô xong được ghi ngay, lô dính 429 để lượt cron sau làm tiếp.
export const EMBED_BATCH = 20;
// Model nhận tối đa 2.048 token; tiếng Việt tốn nhiều token mỗi ký tự hơn tiếng Anh nên chừa rộng.
export const MAX_CHARS = 6000;
// Lọc gợi ý theo z-score trên phân bố độ giống của CHÍNH khoá nguồn, không theo ngưỡng cosine tuyệt đối:
// - Điểm gemini-embedding-001 dồn trong khoảng hẹp (hai khoá IT bất kỳ đã ~0,79), ngưỡng tuyệt đối phụ thuộc model.
// - Khoá "hub" (React, Node.js…) giống vừa vừa với mọi khoá; so với trung bình của chính nó thì chỉ khoá nổi trội mới qua.
// 1,5 chọn bằng cách đo trên 45 khoá (12/2026), coi khoá cùng danh mục con hoặc chung topic là liên quan thật:
// precision 73% / recall 67%, hơn mọi ngưỡng tuyệt đối (0,82: 59% / 73%). Đo lại bằng `pnpm embed:check`.
export const MIN_Z = 1.5;

// Thứ tự topics/sections phải cố định từ phía gọi: đổi thứ tự là đổi hash, job sẽ gọi API lại vô ích.
export type EmbedSource = {
  title: string;
  subtitle: string | null;
  description: string | null;
  learningObjectives: string[];
  topics: { name: string }[];
  sections: { title: string }[];
};

// Chỉ đưa thứ nói về nội dung; giá, giảng viên, đánh giá không làm hai khoá "giống nhau".
// Mô tả để cuối vì dài và loãng nhất: vượt MAX_CHARS thì nó bị cắt trước.
export function courseEmbeddingText(c: EmbedSource): string {
  return [
    c.title,
    c.subtitle,
    c.topics.map((t) => t.name).join(', '),
    c.learningObjectives.join('; '),
    c.sections.map((s) => s.title).join('; '),
    c.description,
  ]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join('\n')
    .slice(0, MAX_CHARS);
}

export const embeddingHash = (text: string) => createHash('sha256').update(text).digest('hex');

export function embedRequestBody(texts: string[]) {
  return {
    requests: texts.map((text) => ({
      model: `models/${EMBED_MODEL}`,
      content: { parts: [{ text }] },
      taskType: 'SEMANTIC_SIMILARITY',
      outputDimensionality: EMBED_DIM,
    })),
  };
}

// Response sai hình dạng thì ném lỗi cho cả lô: thà bỏ lượt (lượt sau thử lại) còn hơn ghi vector lệch khoá.
export function parseEmbeddings(json: unknown, n: number): number[][] {
  const list = (json as { embeddings?: { values?: unknown }[] } | null)?.embeddings;
  if (!Array.isArray(list) || list.length !== n) {
    throw new Error(`Gemini trả ${Array.isArray(list) ? list.length : 'không có'} embedding, cần ${n}`);
  }
  return list.map((e, i) => {
    const v = e?.values;
    if (!Array.isArray(v) || v.length !== EMBED_DIM || !v.every((x) => typeof x === 'number' && Number.isFinite(x))) {
      throw new Error(`Embedding thứ ${i} sai định dạng hoặc không đủ ${EMBED_DIM} chiều`);
    }
    return v as number[];
  });
}

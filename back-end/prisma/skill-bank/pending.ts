import type { SkillSeedQuestion } from './types.ts';
import { norm } from './validate.ts';

export function pendingQuestions(questions: SkillSeedQuestion[], existing: { id: string; stem: string }[]) {
  // Các câu gốc được cấp ID ngẫu nhiên khi nạp. Không khôi phục đề cũ nếu admin đã sửa.
  if (!existing.length) return questions;
  const ids = new Set(existing.map((q) => q.id));
  const stems = new Set(existing.map((q) => norm(q.stem)));
  return questions.filter((q) => q.seedId && !ids.has(q.seedId) && !stems.has(norm(q.stem)));
}

// Câu đang có trong DB mà chưa gắn domain → tên domain theo file. Câu đã gắn thì giữ, có thể admin đã đổi.
export function missingDomains(questions: SkillSeedQuestion[], existing: { id: string; stem: string; domainId: string | null; archivedAt: Date | null }[]) {
  const byId = new Map(questions.flatMap((q) => (q.seedId ? [[q.seedId, q.domain] as const] : [])));
  const byStem = new Map(questions.map((q) => [norm(q.stem), q.domain]));
  const ids = new Map<string, string[]>();
  let unknown = 0;
  for (const e of existing.filter((q) => !q.domainId)) {
    const name = byId.get(e.id) ?? byStem.get(norm(e.stem));
    if (name) ids.set(name, [...(ids.get(name) ?? []), e.id]);
    else if (!e.archivedAt) unknown++;
  }
  return { ids, unknown };
}

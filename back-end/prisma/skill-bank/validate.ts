import { DOMAIN_MIN, PER_TOPIC, SKILL_BANK_TOPICS, SKILL_DOMAINS, type SkillSeedQuestion, SMALL_BANK_SIZES } from './types.ts';

// Cùng giới hạn với quiz (QUIZ_LIMITS / quiz.schemas.ts): đề ≤ 5000, 2–5 đáp án, đáp án ≤ 500.
export const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

export function validateBank(bank: Record<string, SkillSeedQuestion[]>, { strict, topics = SKILL_BANK_TOPICS }: { strict: boolean; topics?: readonly string[] }): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  if (strict) {
    for (const slug of topics) if (!bank[slug]) errs.push(`Thiếu topic ${slug}`);
  }
  for (const [slug, qs] of Object.entries(bank)) {
    const target = SMALL_BANK_SIZES[slug] ?? PER_TOPIC;
    const minimum = target < PER_TOPIC ? { ...DOMAIN_MIN, total: 9 } : DOMAIN_MIN;
    if (strict && qs.length !== target) errs.push(`${slug}: có ${qs.length} câu, cần ${target}`);
    if (strict) {
      if (![0, 40].includes(qs.filter((q) => !q.seedId).length)) errs.push(`${slug}: chỉ 40 câu gốc của topic cũ được thiếu seedId`);
      for (const d of ['easy', 'medium', 'hard'] as const) {
        const n = qs.filter((q) => q.difficulty === d).length;
        const expected = Math.floor(target / 3) + (d === 'medium' ? target % 3 : 0);
        if (n !== expected) errs.push(`${slug}: ${n} câu ${d}, cần ${expected}`);
      }
    }
    if (strict) errs.push(...answerLeakErrors(slug, qs));
    const domains = SKILL_DOMAINS[slug];
    if (strict && domains) {
      for (const d of domains) {
        const inD = qs.filter((q) => q.domain === d);
        if (inD.length < minimum.total) errs.push(`${slug}: domain "${d}" có ${inD.length} câu, cần ≥ ${minimum.total}`);
        for (const lv of ['easy', 'medium', 'hard'] as const) {
          const n = inD.filter((q) => q.difficulty === lv).length;
          if (n < minimum.perDifficulty) errs.push(`${slug}: domain "${d}" có ${n} câu ${lv}, cần ≥ ${minimum.perDifficulty}`);
        }
      }
    }
    const stems = new Set<string>();
    qs.forEach((q, i) => {
      const at = `${slug} #${i + 1}`;
      if (q.seedId !== undefined) {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[47][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(q.seedId)) errs.push(`${at}: seedId không hợp lệ`);
        if (ids.has(q.seedId)) errs.push(`${at}: seedId trùng`);
        ids.add(q.seedId);
      }
      if (domains && !domains.includes(q.domain ?? '')) errs.push(`${at}: domain "${q.domain ?? ''}" không thuộc danh sách của topic`);
      if (!domains && q.domain !== undefined) errs.push(`${at}: topic chưa có danh sách domain, câu không được gắn domain`);
      if (!q.stem.trim() || q.stem.length > 5000) errs.push(`${at}: đề trống hoặc > 5000 ký tự`);
      if (stems.has(norm(q.stem))) errs.push(`${at}: đề trùng`);
      stems.add(norm(q.stem));
      if (q.options.length < 2 || q.options.length > 5) errs.push(`${at}: cần 2–5 đáp án`);
      if (new Set(q.options.map((o) => norm(o.content))).size !== q.options.length) errs.push(`${at}: đáp án trùng`);
      if (q.options.some((o) => !o.content.trim() || o.content.length > 500)) errs.push(`${at}: đáp án trống hoặc > 500 ký tự`);
      const correct = q.options.filter((o) => o.correct).length;
      if (q.type === 'single_choice' && correct !== 1) errs.push(`${at}: câu một đáp án phải có đúng 1 đáp án đúng`);
      if (q.type === 'multiple_choice' && correct < 2) errs.push(`${at}: câu nhiều đáp án cần ≥ 2 đáp án đúng`);
    });
  }
  return errs;
}

// Guard chống lộ đáp án (R4): máy bắt thay cho mắt người khi soạn hàng trăm câu.
function answerLeakErrors(slug: string, qs: SkillSeedQuestion[]): string[] {
  const errs: string[] = [];
  const singles = qs.filter((q) => q.type === 'single_choice');
  const multis = qs.filter((q) => q.type === 'multiple_choice');
  const [min, max] = SMALL_BANK_SIZES[slug] ? [8, 10] : [12, 15];
  if (multis.length < min || multis.length > max) errs.push(`${slug}: cần ${min}–${max} câu multiple_choice, có ${multis.length}`);
  // Đáp án đúng là phương án dài nhất duy nhất → đoán được nhờ độ dài.
  const longest = singles.filter((q) => {
    const c = q.options.find((o) => o.correct);
    if (!c) return false; // câu lỗi đã bị báo ở nơi khác, không ném
    return q.options.every((o) => o === c || o.content.length < c.content.length);
  }).length;
  if (singles.length && longest / singles.length > 0.35) {
    errs.push(`${slug}: ${longest}/${singles.length} câu single_choice có đáp án đúng dài nhất duy nhất (tối đa 35%)`);
  }
  for (let p = 0; p < 5; p++) {
    const s = singles.filter((q) => q.options[p]?.correct).length;
    if (singles.length && s / singles.length > 0.4) errs.push(`${slug}: vị trí ${p + 1} chứa ${s}/${singles.length} đáp án đúng của single_choice (tối đa 40%)`);
    const m = multis.filter((q) => q.options[p]?.correct).length;
    if (multis.length && m / multis.length > 0.7) errs.push(`${slug}: vị trí ${p + 1} đúng ở ${m}/${multis.length} câu multiple_choice (tối đa 70%)`);
  }
  return errs;
}

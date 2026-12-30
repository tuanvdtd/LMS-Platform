// back-end/src/recommendations/recommend-rules.ts
// File này chỉ được `import type`: script đo Precision@K chạy nó trực tiếp bằng node --experimental-strip-types.
import type { Occupation, SkillLevel } from '@prisma/client';

export type TopicRef = { id: string; slug: string; name: string };
export type DomainRef = { id: string; name: string };
export type CandidateCourse = {
  id: string;
  level: SkillLevel | null;
  ratingAvg: number;
  paid: boolean;
  topics: { topicId: string; isPrimary: boolean }[]; // chỉ các topic đang xét (mục tiêu / nghề / đã đo / học tiếp)
  domainIds: string[]; // các phần khoá có dạy; chỉ cần những phần học viên đang yếu
};
export type CourseRef = { id: string; slug: string; title: string };
export type FieldRef = { slug: string; name: string; parentSlug: string | null }; // danh mục cấp 1 hoặc cấp 2
export type FieldCourse = { id: string; enrollmentCount: number; paid: boolean };
export type RecommendInput = {
  topics: Map<string, TopicRef>;
  targets: string[]; // topic học viên theo dõi, theo thứ tự thêm
  occupation: { value: Occupation; topicIds: string[] } | null; // topicIds theo position
  userLevel: SkillLevel | null;
  courses: CandidateCourse[]; // đã loại khoá đã ghi danh và khoá của chính học viên
  skills: Map<string, number>; // topicId → % thành thạo; CHỈ topic đã làm bài đánh giá
  weakDomains: Map<string, DomainRef[]>; // topicId → phần nên ôn trước trong tối đa 3 lượt đánh giá gần nhất
  prereqs: Map<string, string[]>; // topicId → topic tiên quyết trực tiếp
  // Khoá có nội dung gần khoá học gần nhất, giống nhất trước; đã loại khoá đã học và khoá của chính học viên.
  contentPicks?: RecPick[];
};
export type Reason =
  // domains: những phần đang yếu mà chính khoá này có dạy; rỗng khi chưa khoá nào dạy hoặc chưa rõ.
  | { type: 'gap'; topic: TopicRef; pct: number; domains: DomainRef[]; blockedTopic?: TopicRef; unmeasuredPrereqs: TopicRef[] }
  | { type: 'next'; topic: TopicRef; after: TopicRef; pct: number }
  | { type: 'similar_content'; course: CourseRef }
  | { type: 'goal'; topic: TopicRef }
  | { type: 'occupation'; occupation: Occupation; topics: TopicRef[] }
  | { type: 'field'; field: FieldRef };
export type GroupType = Reason['type'];
export type RecPick = { courseId: string; reason: Reason };
export type PickGroup = { type: GroupType; picks: RecPick[] };

export const GROUP_LIMIT = 8;
export const GOAL_TOPIC_LIMIT = 5; // số topic theo dõi hiện ở nhóm goal, theo thứ tự học viên chọn
export const WEAK_PCT = 60; // dưới mức này là topic hụt
export const BEGINNER_PCT = 40; // dưới mức này hợp khoá cơ bản, từ đây tới WEAK_PCT hợp khoá trung cấp
// Lĩnh vực mời học viên chưa có gợi ý, theo thứ tự hiển thị. Trộn hai cấp danh mục vì riêng "Phát triển" đã chiếm phần lớn số khoá;
// các mục không được lồng nhau, nếu không một khoá sẽ nằm ở hai lĩnh vực.
export const FIELD_SLUGS = ['programming-languages', 'development-tools', 'web-development', 'artificial-intelligence', 'data-science'];
export const FIELD_LIMIT = 3; // số lĩnh vực hiện cùng lúc, các mục sau là dự phòng
export const FIELD_MIN_COURSES = 4; // ít hơn thì không đủ một hàng trên máy tính

const paidFirst = (a: { paid: boolean }, b: { paid: boolean }) => Number(b.paid) - Number(a.paid);

// Bằng sao như trên thẻ (một chữ số thập phân) thì khoá có phí trước.
const byStars = (a: CandidateCourse, b: CandidateCourse) =>
  Math.round(b.ratingAvg * 10) - Math.round(a.ratingAvg * 10) || paidFirst(a, b) || b.ratingAvg - a.ratingAvg;

// Độ giống là số thực nên gần như không bao giờ bằng tuyệt đối: lệch dưới một phần trăm coi như bằng.
export function similarPaidFirst<T extends { score: number; paid: boolean }>(neighbors: readonly T[]): T[] {
  const pct = (n: T) => Math.round(n.score * 100);
  return [...neighbors].sort((a, b) => pct(b) - pct(a) || paidFirst(a, b) || b.score - a.score);
}

// Nhóm xếp theo thứ tự trong mảng; khoá chỉ nằm ở nhóm đầu tiên khớp. Riêng goal hiện mỗi topic một tab, đã tự giới hạn
// theo topic và giữ cả khoá nhóm trên đã có, nếu không tab của topic ít khoá sẽ trống.
export function recommend(input: RecommendInput): PickGroup[] {
  const steps: [GroupType, RecPick[]][] = [
    ['gap', gapPicks(input)],
    ['next', nextPicks(input)],
    ['similar_content', input.contentPicks ?? []],
    ['goal', goalPicks(input)],
    ['occupation', occupationPicks(input)],
  ];
  const used = new Set<string>();
  const groups: PickGroup[] = [];
  for (const [type, picks] of steps) {
    const kept = type === 'goal' ? picks : picks.filter((p) => !used.has(p.courseId)).slice(0, GROUP_LIMIT);
    for (const p of kept) used.add(p.courseId);
    if (kept.length) groups.push({ type, picks: kept });
  }
  return groups;
}

// Khoá đang học chỉ cho một hàng gợi ý nên vẫn cần thêm lĩnh vực; nghề, kỹ năng và bài đánh giá thì đã đủ căn cứ.
export const needsFields = (groups: readonly PickGroup[]) => groups.every((g) => g.type === 'similar_content');

export function fieldPicks(fields: readonly { field: FieldRef; courses: readonly FieldCourse[] }[], shown: readonly PickGroup[]): RecPick[] {
  const used = new Set(shown.flatMap((g) => g.picks.map((p) => p.courseId)));
  return fields
    .map(({ field, courses }) =>
      courses
        .filter((c) => !used.has(c.id))
        .sort((a, b) => b.enrollmentCount - a.enrollmentCount || paidFirst(a, b))
        .slice(0, GROUP_LIMIT)
        .map((c) => ({ courseId: c.id, reason: { type: 'field' as const, field } })),
    )
    .filter((picks) => picks.length >= FIELD_MIN_COURSES)
    .slice(0, FIELD_LIMIT)
    .flat();
}

// Không lọc level: học viên đã tự chọn topic, lọc thêm dễ ra rỗng.
function goalPicks({ topics, targets, courses }: RecommendInput): RecPick[] {
  return targets
    .map((topicId) =>
      courses
        .flatMap((c) => {
          const t = c.topics.find((x) => x.topicId === topicId);
          return t ? [{ c, primary: t.isPrimary }] : [];
        })
        .sort((a, b) => Number(b.primary) - Number(a.primary) || byStars(a.c, b.c))
        .slice(0, GROUP_LIMIT)
        .map(({ c }) => ({ courseId: c.id, reason: { type: 'goal' as const, topic: topics.get(topicId)! } })),
    )
    .filter((picks) => picks.length)
    .slice(0, GOAL_TOPIC_LIMIT)
    .flat();
}

function occupationPicks({ topics, occupation, userLevel, courses }: RecommendInput): RecPick[] {
  if (!occupation) return [];
  const fits = (c: CandidateCourse) => !userLevel || c.level === userLevel || c.level === 'all_levels';
  return courses
    .map((c) => ({ c, matched: occupation.topicIds.filter((id) => c.topics.some((t) => t.topicId === id)) }))
    .filter((x) => x.matched.length)
    .sort(
      (a, b) =>
        // Khoá lệch trình độ chỉ xếp sau chứ không loại, để nghề ít khoá vẫn đủ gợi ý.
        Number(fits(b.c)) - Number(fits(a.c)) ||
        b.matched.length - a.matched.length ||
        Number(!!userLevel && b.c.level === userLevel) - Number(!!userLevel && a.c.level === userLevel) ||
        byStars(a.c, b.c),
    )
    .map(({ c, matched }) => ({
      courseId: c.id,
      reason: { type: 'occupation' as const, occupation: occupation.value, topics: matched.map((id) => topics.get(id)!) },
    }));
}

// Mọi topic tiên quyết trực tiếp và gián tiếp. `seen` chặn lặp vô hạn nếu dữ liệu cạnh lỡ tạo vòng.
export function ancestors(topicId: string, prereqs: ReadonlyMap<string, readonly string[]>): string[] {
  const seen = new Set([topicId]);
  const stack = [...(prereqs.get(topicId) ?? [])];
  const out: string[] = [];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    stack.push(...(prereqs.get(id) ?? []));
  }
  return out;
}

export type GapTarget = { topicId: string; pct: number; blockedId?: string };

// Mỗi topic hụt được chuyển về topic tiên quyết hụt sâu nhất của nó (học React khi JavaScript còn yếu thì
// không vào). Topic tiên quyết chưa đo không chặn. Thứ tự trả về: đích của topic hụt nặng nhất trước.
// Chỉ chuyển về topic còn khoá để gợi ý (teachable): gốc hụt mà hết khoá thì lùi lại topic hụt gần nó nhất,
// nếu không mọi lỗ hổng phía sau bị nuốt mất và học viên không thấy gợi ý nào.
export function gapTargets(
  skills: ReadonlyMap<string, number>,
  prereqs: ReadonlyMap<string, readonly string[]>,
  teachable: ReadonlySet<string>,
): GapTarget[] {
  const isWeak = (id: string) => (skills.get(id) ?? 100) < WEAK_PCT;
  const blocks = (id: string) => isWeak(id) && teachable.has(id);
  const byPct = (a: string, b: string) => skills.get(a)! - skills.get(b)! || a.localeCompare(b);
  const targets = new Map<string, GapTarget>();
  for (const t of [...skills.keys()].filter(isWeak).sort(byPct)) {
    const weakAncestors = ancestors(t, prereqs).filter(blocks);
    const roots = weakAncestors.filter((a) => !ancestors(a, prereqs).some(blocks));
    // roots chỉ rỗng khi cạnh tạo vòng; khi đó lấy tạm tổ tiên hụt nặng nhất.
    const target = weakAncestors.length ? [...(roots.length ? roots : weakAncestors)].sort(byPct)[0] : t;
    const g = targets.get(target) ?? { topicId: target, pct: skills.get(target)! };
    // Topic bị chặn = topic hụt nặng nhất dồn về đích này (vòng lặp đi từ hụt nặng tới nhẹ).
    if (target !== t) g.blockedId ??= t;
    targets.set(target, g);
  }
  return [...targets.values()];
}

const teaching = <T extends CandidateCourse>(courses: readonly T[], topicId: string) =>
  courses.flatMap((c) => {
    const t = c.topics.find((x) => x.topicId === topicId);
    return t ? [{ c, primary: t.isPrimary }] : [];
  });

type Queued = { lead: boolean; pick: RecPick };

// Xoay vòng giữa các đích để một topic nhiều khoá không chiếm hết chỗ của nhóm. Khoá dạy đúng thứ cần học (lead) của MỌI
// đích đi trước; khoá chỉ nhắc tới topic đó như topic phụ xếp sau cùng, vì nó dạy thứ khác là chính
// (khoá React gắn phụ JavaScript không vá được lỗ hổng JavaScript).
function interleave(queues: readonly Queued[][]): RecPick[] {
  const picks: RecPick[] = [];
  const used = new Set<string>();
  for (const lead of [true, false]) {
    const qs = queues.map((q) => q.filter((x) => x.lead === lead).map((x) => x.pick));
    for (let more = true; more; ) {
      more = false;
      for (const q of qs) {
        while (q.length && used.has(q[0].courseId)) q.shift();
        const p = q.shift();
        if (!p) continue;
        used.add(p.courseId);
        picks.push(p);
        more = true;
      }
    }
  }
  return picks;
}

// Dùng cùng thứ tự cho nhóm lỗ hổng và từng phần ôn tập trên trang kết quả.
export function rankGapCourses<T extends CandidateCourse>(
  courses: readonly T[], topicId: string, pct: number, weak: readonly DomainRef[],
) {
  const fitLevel: SkillLevel = pct < BEGINNER_PCT ? 'beginner' : 'intermediate';
  const fits = (c: CandidateCourse) => c.level === fitLevel || c.level === 'all_levels';
  return teaching(courses, topicId)
    .map((x) => ({ ...x, domains: weak.filter((d) => x.c.domainIds.includes(d.id)) }))
    .sort((a, b) =>
      b.domains.length - a.domains.length ||
      Number(b.primary) - Number(a.primary) ||
      Number(fits(b.c)) - Number(fits(a.c)) ||
      byStars(a.c, b.c),
    );
}

function gapPicks({ topics, skills, weakDomains, prereqs, courses }: RecommendInput): RecPick[] {
  const teachable = new Set(courses.flatMap((c) => c.topics.map((t) => t.topicId)));
  const queues = gapTargets(skills, prereqs, teachable).map((g) => {
    return rankGapCourses(courses, g.topicId, g.pct, weakDomains.get(g.topicId) ?? [])
      .map(({ c, primary, domains }): Queued => ({
        lead: primary || domains.length > 0,
        pick: {
          courseId: c.id,
          reason: {
            type: 'gap',
            topic: topics.get(g.topicId)!,
            pct: g.pct,
            domains,
            ...(g.blockedId ? { blockedTopic: topics.get(g.blockedId)! } : {}),
            unmeasuredPrereqs: (prereqs.get(g.topicId) ?? []).filter((id) => !skills.has(id)).map((id) => topics.get(id)!),
          },
        },
      }));
  });
  return interleave(queues);
}

export type NextTopic = { topicId: string; afterId: string };

// Topic học tiếp được: chưa đo, có topic tiên quyết trực tiếp đã vững và không còn topic tiên quyết nào hụt.
// Có mục tiêu (goals: topic theo dõi rồi tới topic của nghề) thì chỉ lấy trong đó, vì một topic nền như Python mở ra
// hàng chục hướng. Thứ tự theo goals; không có mục tiêu thì topic nền vững nhất trước.
export function nextTopics(
  skills: ReadonlyMap<string, number>,
  prereqs: ReadonlyMap<string, readonly string[]>,
  goals: readonly string[],
): NextTopic[] {
  const pct = (id: string) => skills.get(id) ?? -1;
  const found = [...prereqs].flatMap(([topicId, direct]) => {
    if (skills.has(topicId) || ancestors(topicId, prereqs).some((id) => skills.has(id) && pct(id) < WEAK_PCT)) return [];
    const after = direct.filter((id) => pct(id) >= WEAK_PCT).sort((a, b) => pct(b) - pct(a) || a.localeCompare(b))[0];
    return after && (!goals.length || goals.includes(topicId)) ? [{ topicId, afterId: after }] : [];
  });
  return found.sort(
    (a, b) => goals.indexOf(a.topicId) - goals.indexOf(b.topicId) || pct(b.afterId) - pct(a.afterId) || a.topicId.localeCompare(b.topicId),
  );
}

// Chỉ lấy khoá lấy topic đó làm chính; học viên mới vào topic nên khoá cơ bản trước.
function nextPicks({ topics, targets, occupation, skills, prereqs, courses }: RecommendInput): RecPick[] {
  const fits = (c: CandidateCourse) => c.level === 'beginner' || c.level === 'all_levels';
  return interleave(
    nextTopics(skills, prereqs, [...targets, ...(occupation?.topicIds ?? [])]).map(({ topicId, afterId }) =>
      teaching(courses, topicId)
        .filter((x) => x.primary)
        .sort((a, b) => Number(fits(b.c)) - Number(fits(a.c)) || byStars(a.c, b.c))
        .map(({ c }) => ({
          lead: true,
          pick: { courseId: c.id, reason: { type: 'next' as const, topic: topics.get(topicId)!, after: topics.get(afterId)!, pct: skills.get(afterId)! } },
        })),
    ),
  );
}

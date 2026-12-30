// back-end/src/recommendations/recommend-rules.ts
// File này chỉ được `import type`: script đo gợi ý chạy nó trực tiếp bằng node --experimental-strip-types.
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
  skills: Map<string, number>; // topicId → điểm Elo; CHỈ topic đã làm bài đánh giá
  lastMeasured: Map<string, number>; // topicId → thời điểm làm bài gần nhất (ms)
  testable: ReadonlySet<string>; // topic có bài đánh giá
  weakDomains: Map<string, DomainRef[]>; // topicId → phần nên ôn trước trong tối đa 3 lượt đánh giá gần nhất
  prereqs: Map<string, string[]>; // topicId → topic tiên quyết trực tiếp
  // Khoá có nội dung gần khoá học gần nhất, giống nhất trước; đã loại khoá đã học và khoá của chính học viên.
  contentPicks?: RecPick[];
};
export type Reason =
  // domains: những phần đang yếu mà chính khoá này có dạy.
  // unlocks: các topic hụt khác trong nhóm phải học sau topic này.
  | { type: 'gap'; topic: TopicRef; rating: number; domains: DomainRef[]; unlocks: TopicRef[]; unmeasuredPrereqs: TopicRef[] }
  | { type: 'next'; topic: TopicRef; after: TopicRef; rating: number }
  | { type: 'similar_content'; course: CourseRef }
  | { type: 'goal'; topic: TopicRef }
  | { type: 'occupation'; occupation: Occupation; topics: TopicRef[] }
  | { type: 'field'; field: FieldRef };
export type GroupType = Reason['type'];
export type RecPick = { courseId: string; reason: Reason };
export type PickGroup = { type: GroupType; picks: RecPick[] };

export const GROUP_LIMIT = 8;
export const GOAL_TOPIC_LIMIT = 5; // số topic theo dõi hiện ở nhóm goal, theo thứ tự học viên chọn
export const GAP_TOPIC_LIMIT = 3;
export const READY_RATING = 1400; // dưới mức này là topic hụt, từ mức này đủ nền để học topic kế tiếp
export const BEGINNER_RATING = 1300; // dưới mức này hợp khoá cơ bản, từ đây trở lên hợp khoá trung cấp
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

// Nhóm xếp theo thứ tự trong mảng; khoá chỉ nằm ở nhóm đầu tiên khớp. Riêng gap và goal chia theo topic, đã tự giới hạn
// số khoá mỗi topic; goal giữ cả khoá nhóm trên đã có, nếu không topic ít khoá sẽ trống.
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
    const byTopic = type === 'gap' || type === 'goal';
    const kept = byTopic ? picks : picks.filter((p) => !used.has(p.courseId)).slice(0, GROUP_LIMIT);
    for (const p of kept) used.add(p.courseId);
    if (kept.length) groups.push({ type, picks: kept });
  }
  return groups;
}

// Một nhóm gợi ý chỉ cho một hàng khoá, trang chủ còn trống nên thêm lĩnh vực.
export const needsFields = (groups: readonly PickGroup[]) => groups.length < 2;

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

// Topic nền đứng trước topic cần nó; ngoài ra điểm thấp trước.
function foundationFirst(ids: readonly string[], skills: ReadonlyMap<string, number>, needs: ReadonlyMap<string, readonly string[]>): string[] {
  const left = [...ids].sort((a, b) => skills.get(a)! - skills.get(b)! || a.localeCompare(b));
  const out: string[] = [];
  while (left.length) {
    const free = left.findIndex((id) => !needs.get(id)!.some((n) => left.includes(n)));
    out.push(...left.splice(Math.max(0, free), 1)); // -1 chỉ khi cạnh tạo vòng
  }
  return out;
}

// Các topic hụt để gợi ý: đi từ topic làm gần nhất, topic nào còn nền hụt thì lấy nền trước, vì học React khi JavaScript
// còn yếu thì không vào. teachable: topic còn khoá để gợi ý; topic khác không được chiếm chỗ.
export function gapTopics(
  skills: ReadonlyMap<string, number>,
  lastMeasured: ReadonlyMap<string, number>,
  prereqs: ReadonlyMap<string, readonly string[]>,
  teachable: ReadonlySet<string>,
): string[] {
  const at = (id: string) => lastMeasured.get(id) ?? 0;
  const weak = [...skills.keys()]
    .filter((id) => skills.get(id)! < READY_RATING && teachable.has(id))
    .sort((a, b) => at(b) - at(a) || skills.get(a)! - skills.get(b)! || a.localeCompare(b));
  const needs = new Map(weak.map((id) => [id, ancestors(id, prereqs).filter((a) => weak.includes(a))]));
  const picked = new Set(weak.flatMap((id) => [...foundationFirst(needs.get(id)!, skills, needs), id]));
  return foundationFirst([...picked].slice(0, GAP_TOPIC_LIMIT), skills, needs);
}

const teaching = <T extends CandidateCourse>(courses: readonly T[], topicId: string) =>
  courses.flatMap((c) => {
    const t = c.topics.find((x) => x.topicId === topicId);
    return t ? [{ c, primary: t.isPrimary }] : [];
  });

// Xoay vòng giữa các topic để một topic nhiều khoá không chiếm hết chỗ của nhóm.
function interleave(queues: readonly RecPick[][]): RecPick[] {
  const picks: RecPick[] = [];
  const used = new Set<string>();
  for (let more = true; more; ) {
    more = false;
    for (const q of queues) {
      while (q.length && used.has(q[0].courseId)) q.shift();
      const p = q.shift();
      if (!p) continue;
      used.add(p.courseId);
      picks.push(p);
      more = true;
    }
  }
  return picks;
}

// Dùng cùng thứ tự cho nhóm lỗ hổng và từng phần ôn tập trên trang kết quả. weak: phần yếu nhất trước.
// Khoá dạy đúng một phần yếu được lấy xen kẽ giữa các phần, nếu không phần nhiều khoá sẽ chiếm hết chỗ.
export function rankGapCourses<T extends CandidateCourse>(
  courses: readonly T[], topicId: string, rating: number, weak: readonly DomainRef[],
) {
  const fitLevel: SkillLevel = rating < BEGINNER_RATING ? 'beginner' : 'intermediate';
  const fits = (c: CandidateCourse) => c.level === fitLevel || c.level === 'all_levels';
  const served = new Map<string, number>();
  const turn = ({ domains }: { domains: readonly DomainRef[] }) => {
    if (domains.length !== 1) return 0;
    const { id } = domains[0];
    const nth = served.get(id) ?? 0;
    served.set(id, nth + 1);
    return nth * weak.length + weak.findIndex((d) => d.id === id);
  };
  return teaching(courses, topicId)
    .map((x) => ({ ...x, domains: weak.filter((d) => x.c.domainIds.includes(d.id)) }))
    .sort((a, b) =>
      b.domains.length - a.domains.length ||
      Number(b.primary) - Number(a.primary) ||
      Number(fits(b.c)) - Number(fits(a.c)) ||
      byStars(a.c, b.c),
    )
    .map((x) => ({ x, turn: turn(x) }))
    .sort((a, b) => b.x.domains.length - a.x.domains.length || a.turn - b.turn)
    .map(({ x }) => x);
}

// Khoá gắn topic làm phụ dạy thứ khác là chính, nên chỉ lấy khi nó dạy đúng phần đang yếu.
function gapPicks({ topics, skills, lastMeasured, weakDomains, prereqs, courses }: RecommendInput): RecPick[] {
  const offers = new Map(
    [...skills].map(([id, rating]) => [
      id,
      rankGapCourses(courses, id, rating, weakDomains.get(id) ?? []).filter((x) => x.primary || x.domains.length).slice(0, GROUP_LIMIT),
    ]),
  );
  const shown = gapTopics(skills, lastMeasured, prereqs, new Set([...offers].filter(([, xs]) => xs.length).map(([id]) => id)));
  const refs = (ids: readonly string[]) => ids.map((id) => topics.get(id)!);
  return shown.flatMap((id) => {
    const about = {
      type: 'gap' as const,
      topic: topics.get(id)!,
      rating: skills.get(id)!,
      unlocks: refs(shown.filter((t) => ancestors(t, prereqs).includes(id))),
      unmeasuredPrereqs: refs((prereqs.get(id) ?? []).filter((p) => !skills.has(p))),
    };
    return offers.get(id)!.map(({ c, domains }) => ({ courseId: c.id, reason: { ...about, domains } }));
  });
}

export type NextTopic = { topicId: string; afterId: string };

// Topic học tiếp được: chưa đo, có topic tiên quyết trực tiếp đã vững và không còn topic tiên quyết nào hụt.
// Topic tiên quyết trực tiếp có bài đánh giá mà chưa đo thì chưa biết đã đủ nền hay chưa, nên chưa mở.
// Có mục tiêu (goals: topic theo dõi rồi tới topic của nghề) thì chỉ lấy trong đó, vì một topic nền như Python mở ra
// hàng chục hướng. Thứ tự theo goals; không có mục tiêu thì topic nền vững nhất trước.
export function nextTopics(
  skills: ReadonlyMap<string, number>,
  prereqs: ReadonlyMap<string, readonly string[]>,
  goals: readonly string[],
  testable: ReadonlySet<string>,
): NextTopic[] {
  const rating = (id: string) => skills.get(id) ?? -1;
  const found = [...prereqs].flatMap(([topicId, direct]) => {
    if (skills.has(topicId) || ancestors(topicId, prereqs).some((id) => skills.has(id) && rating(id) < READY_RATING)) return [];
    if (direct.some((id) => testable.has(id) && !skills.has(id))) return [];
    const after = direct.filter((id) => rating(id) >= READY_RATING).sort((a, b) => rating(b) - rating(a) || a.localeCompare(b))[0];
    return after && (!goals.length || goals.includes(topicId)) ? [{ topicId, afterId: after }] : [];
  });
  return found.sort(
    (a, b) => goals.indexOf(a.topicId) - goals.indexOf(b.topicId) || rating(b.afterId) - rating(a.afterId) || a.topicId.localeCompare(b.topicId),
  );
}

// Chỉ lấy khoá lấy topic đó làm chính; học viên mới vào topic nên khoá cơ bản trước.
function nextPicks({ topics, targets, occupation, skills, prereqs, courses, testable }: RecommendInput): RecPick[] {
  const fits = (c: CandidateCourse) => c.level === 'beginner' || c.level === 'all_levels';
  return interleave(
    nextTopics(skills, prereqs, [...targets, ...(occupation?.topicIds ?? [])], testable).map(({ topicId, afterId }) =>
      teaching(courses, topicId)
        .filter((x) => x.primary)
        .sort((a, b) => Number(fits(b.c)) - Number(fits(a.c)) || byStars(a.c, b.c))
        .map(({ c }) => ({
          courseId: c.id,
          reason: { type: 'next' as const, topic: topics.get(topicId)!, after: topics.get(afterId)!, rating: skills.get(afterId)! },
        })),
    ),
  );
}

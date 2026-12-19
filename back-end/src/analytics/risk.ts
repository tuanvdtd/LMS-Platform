// Mức nguy cơ bỏ học chỉ theo số ngày chưa vào học. Không import gì để seed dùng lại được.
export const RISK = { newDays: 7, watchInactive: 7, highInactive: 21, nudgeWindow: 7 } as const;

const DAY = 86_400_000;

export type RiskLevel = 'high' | 'watch' | 'ok' | 'new' | 'done';
export type Risk = { level: RiskLevel; inactiveDays: number };
export type EnrollmentActivity = { enrolledAt: Date; lastActiveAt: Date | null; completedAt: Date | null };

// Vừa ghi danh mà chưa mở bài cũng là một lần hoạt động.
export const lastSeen = (e: EnrollmentActivity) => Math.max(e.enrolledAt.getTime(), e.lastActiveAt?.getTime() ?? 0);
const daysSince = (now: Date, at: number) => Math.max(0, Math.floor((now.getTime() - at) / DAY));

// Mọi khoá đang xét của một học viên (ít nhất một): tính theo lần hoạt động gần nhất ở bất kỳ khoá nào.
export function assessRisk(now: Date, enrollments: EnrollmentActivity[]): Risk {
  const inactiveDays = daysSince(now, Math.max(...enrollments.map(lastSeen)));
  const level = (): RiskLevel => {
    if (enrollments.every((e) => e.completedAt)) return 'done';
    if (daysSince(now, Math.min(...enrollments.map((e) => e.enrolledAt.getTime()))) < RISK.newDays) return 'new';
    if (inactiveDays > RISK.highInactive) return 'high';
    return inactiveDays >= RISK.watchInactive ? 'watch' : 'ok';
  };
  return { level: level(), inactiveDays };
}

// Vừa vào nguy cơ cao trong 7 ngày qua và chưa được nhắc từ lần học cuối. Người vắng lâu không bị đếm lại mỗi ngày.
export function needsNudge(inactiveDays: number, lastNudgeAt: Date | null, lastActiveAt: Date | null) {
  const justCrossed = inactiveDays > RISK.highInactive && inactiveDays <= RISK.highInactive + RISK.nudgeWindow;
  const nudgedThisAbsence = !!lastNudgeAt && (!lastActiveAt || lastNudgeAt > lastActiveAt);
  return justCrossed && !nudgedThisAbsence;
}

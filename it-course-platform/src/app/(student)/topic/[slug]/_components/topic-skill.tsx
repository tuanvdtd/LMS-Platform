'use client';

import { useEffect, useState } from 'react';
import { LevelBadge, SkillAction } from '@/app/(student)/skills/_components/skill-parts';
import { getSkills } from '@/lib/api/skills';
import { authClient } from '@/lib/auth-client';
import { isStaff } from '@/lib/instructor-role';
import type { SkillTopic } from '@/types/skills';

// Mức hiện tại của người xem ở chủ đề này. Trang được cache chung nên hỏi từ trình duyệt; khách, tài khoản nghiệp vụ
// và chủ đề chưa có bài đánh giá thì không hiện gì.
export function TopicSkill({ slug }: { slug: string }) {
  const user = authClient.useSession().data?.user;
  const learnerId = user && !isStaff(user) ? user.id : null;
  const [data, setData] = useState<{ topic: SkillTopic; now: number } | null>(null);

  useEffect(() => {
    if (!learnerId) return;
    let stale = false;
    getSkills().then(
      ({ topics }) => {
        const topic = topics.find((t) => t.slug === slug);
        if (!stale) setData(topic ? { topic, now: Date.now() } : null);
      },
      () => undefined,
    );
    return () => { stale = true; };
  }, [learnerId, slug]);

  if (!learnerId || !data) return null;
  const { topic, now } = data;
  return (
    <section aria-label="Mức của bạn" className="flex items-center justify-between gap-4 md:justify-start">
      {topic.rating === null ? (
        <p className="text-sm text-muted-foreground">Bạn chưa đo kỹ năng này</p>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          Mức của bạn <span className="font-mono text-base font-bold text-foreground">{topic.rating} Elo</span> <LevelBadge rating={topic.rating} />
        </p>
      )}
      <SkillAction t={topic} now={now} />
    </section>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SkillMasteryBar } from '@/components/shared/product-ui';
import { getSkills } from '@/lib/api/skills';
import { authClient } from '@/lib/auth-client';
import { topicHref, topicShortName } from '@/lib/category-links';
import { isStaff } from '@/lib/instructor-role';
import { cn } from '@/lib/utils';
import type { CourseDetail } from '@/types/catalog';
import type { SkillsOverview } from '@/types/skills';

const focusRing = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// Mức kỹ năng của người xem ở đúng những chủ đề khoá này dạy. Chỉ lấy từ bài đánh giá, không suy từ khoá đã học.
export function MySkills({ topics }: { topics: CourseDetail['topics'] }) {
  const { data: session } = authClient.useSession();
  const canMeasure = !!session && !isStaff(session.user);
  const [overview, setOverview] = useState<SkillsOverview | null>(null);
  useEffect(() => {
    if (canMeasure) getSkills().then(setOverview, () => undefined);
  }, [canMeasure]);
  if (!topics.length) return null;

  return (
    <div className="mt-6 border-t pt-5">
      <h3 className="mb-3 font-semibold text-foreground">
        {overview ? 'Năng lực hiện tại của bạn ở các kỹ năng trong khoá học' : 'Kỹ năng khoá này dạy'}
      </h3>
      <ul className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        {topics.map((t) => {
          const name = topicShortName(t.name);
          const measurable = overview?.topics.find((x) => x.slug === t.slug);
          return (
            <li key={t.slug}>
              {typeof measurable?.rating === 'number' ? (
                <SkillMasteryBar name={name} rating={measurable.rating} />
              ) : (
                <span className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 text-sm">
                  <Link href={topicHref(t.slug)} className={cn('rounded-sm font-medium text-foreground underline-offset-4 hover:underline', focusRing)}>{name}</Link>
                  {measurable && (
                    <Link href={`/skills/${t.slug}`} className={cn('rounded-sm font-semibold text-primary underline-offset-4 hover:underline', focusRing)}>
                      Chưa đo · Làm bài đánh giá
                    </Link>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import Link from 'next/link';
import { Target } from 'lucide-react';
import { LevelBars, OCCUPATION_ICON } from '@/components/shared/learner-goal-icons';
import { buttonVariants } from '@/components/ui/button';
import { SKILL_LEVEL_LABEL } from '@/types/instructor-course';
import { LEARNER_LEVELS, OCCUPATION_LABEL } from '@/types/preferences';
import type { SkillsOverview } from '@/types/skills';

export function LearnerGoal({ occupation, level }: SkillsOverview['profile']) {
  const Icon = occupation ? OCCUPATION_ICON[occupation] : Target;
  return (
    <section aria-label="Mục tiêu học" className="flex flex-wrap items-center gap-x-4 gap-y-3 md:ml-auto">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-bold text-foreground">{occupation ? OCCUPATION_LABEL[occupation] : 'Chưa chọn mục tiêu'}</p>
          {occupation ? (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <LevelBars n={level ? LEARNER_LEVELS.indexOf(level) + 1 : 0} className="size-4 shrink-0 text-primary" />
              {level ? SKILL_LEVEL_LABEL[level] : 'Chưa chọn trình độ'}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Chọn nghề để xem năng lực theo lộ trình của nghề đó.</p>
          )}
        </div>
      </div>
      <Link
        href="/onboarding?redirect=/skills"
        className={buttonVariants({ variant: occupation ? 'outline' : 'default', className: 'min-h-11 max-sm:w-full sm:min-h-9' })}
      >
        {occupation ? 'Đổi mục tiêu' : 'Chọn mục tiêu'}
      </Link>
    </section>
  );
}

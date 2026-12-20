'use client';

import { ArrowRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CourseFacets, SkillLevel } from '@/types/catalog';
import { SKILL_LEVEL_LABEL } from '@/types/instructor-course';
import { toggleLevel, useCatalogFilters } from './catalog-filters';

const ring = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// Cầu thang trình độ ở nửa phải đầu trang: bấm một bậc để lọc danh sách bên dưới, bấm lại thì bỏ lọc.
// Các bậc liền nhau và số khoá nằm sát tên bậc để không bị đọc nhầm thành biểu đồ cột.
// Chỉ có từ lg: màn hẹp ưu tiên đưa danh sách khoá lên sớm.

const STEPS: { level: SkillLevel; height: string; fill: string }[] = [
  { level: 'beginner', height: 'h-24', fill: 'bg-current/10 hover:bg-current/15' },
  { level: 'intermediate', height: 'h-38', fill: 'bg-current/16 hover:bg-current/21' },
  { level: 'advanced', height: 'h-52', fill: 'bg-current/22 hover:bg-current/28' },
];

export function LevelSteps({ facets }: { facets?: CourseFacets }) {
  const { params, set } = useCatalogFilters();
  if (!facets || !STEPS.some((s) => facets.level[s.level])) return null;
  return (
    <ol aria-label="Khoá học theo trình độ" className="hidden w-[30rem] shrink-0 items-end self-end lg:flex">
      {STEPS.map(({ level, height, fill }, i) => {
        const n = facets.level[level] ?? 0;
        const active = params.level?.includes(level) ?? false;
        const shape = cn('flex w-full flex-col items-start gap-1 rounded-tl-2xl p-4 text-sm', i === STEPS.length - 1 && 'rounded-tr-2xl', height);
        return (
          <li
            key={level}
            className="min-w-0 flex-1 origin-bottom animate-[step-up_600ms_cubic-bezier(0.16,1,0.3,1)_backwards] motion-reduce:animate-none"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            {n > 0 ? (
              <button
                type="button"
                aria-pressed={active}
                onClick={() => set({ level: toggleLevel(params.level, level) }, true)}
                className={cn('group/step cursor-pointer text-left transition-colors', shape, active ? 'bg-primary text-primary-foreground' : fill, ring)}
              >
                {/* Nền của bậc pha từ màu chữ của lĩnh vực (currentColor) nên màu chữ thường chỉ đặt ở lớp trong. */}
                <span className={cn('flex w-full items-center justify-between gap-2 font-semibold', !active && 'text-foreground')}>
                  {SKILL_LEVEL_LABEL[level]}
                  {active ? (
                    <X className="size-4 shrink-0" aria-hidden />
                  ) : (
                    <ArrowRight
                      className="size-4 shrink-0 transition-transform duration-300 group-hover/step:translate-x-0.5 motion-reduce:transition-none"
                      aria-hidden
                    />
                  )}
                </span>
                <span className={cn(!active && 'text-foreground')}>
                  <span className="text-2xl font-bold tabular-nums">{n}</span> khoá
                </span>
              </button>
            ) : (
              <span className={cn(shape, 'bg-current/5')}>
                <span className="font-semibold text-muted-foreground">{SKILL_LEVEL_LABEL[level]}</span>
                <span className="text-muted-foreground">Chưa có khoá</span>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

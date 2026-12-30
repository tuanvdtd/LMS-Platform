import type { ReactNode } from 'react';
import { fmtDate } from '@/lib/date';
import { MASTERY_LABEL, skillSummary } from '@/lib/skills';
import type { SkillsOverview } from '@/types/skills';
import { LEVEL, LevelBadge } from './skill-parts';

export function SkillSummary({ overview }: { overview: SkillsOverview }) {
  const summary = skillSummary(overview);
  if (!summary) return null;
  const { counts, best, improved, latest } = summary;
  return (
    <section aria-label="Tóm tắt năng lực">
      <dl className="grid rounded-xl border bg-card px-5 max-lg:divide-y lg:grid-cols-[auto_1fr_1fr_1fr] lg:divide-x lg:px-0 lg:py-5">
        <Fact label={`Đã đo ${counts.strong + counts.mid + counts.weak} kỹ năng`}>
          <ul className="flex gap-5">
            {(['strong', 'mid', 'weak'] as const).map((lv) => {
              const { icon: Icon, tone } = LEVEL[lv];
              return (
                <li key={lv} className="flex flex-col">
                  <span className="text-2xl font-extrabold text-foreground tabular-nums">{counts[lv]}</span>
                  <span className="flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
                    <Icon className={`size-3.5 ${tone}`} aria-hidden />{MASTERY_LABEL[lv]}
                  </span>
                </li>
              );
            })}
          </ul>
        </Fact>
        <Fact label="Điểm cao nhất">
          <Skill name={best.name}><Elo value={best.rating} /><LevelBadge rating={best.rating} /></Skill>
        </Fact>
        <Fact label="Tiến bộ nhiều nhất">
          {improved ? (
            <Skill name={improved.name}>
              <Elo value={improved.to} />
              <span className="text-success">Tăng {improved.to - improved.from} điểm từ lần đầu</span>
            </Skill>
          ) : (
            <p className="text-sm text-muted-foreground">Hiển thị khi điểm của một kỹ năng tăng so với lần đánh giá trước.</p>
          )}
        </Fact>
        {latest && (
          <Fact label="Đo gần nhất">
            <Skill name={latest.name}><Elo value={latest.rating} /><span className="text-muted-foreground">{fmtDate(latest.at)}</span></Skill>
          </Fact>
        )}
      </dl>
    </section>
  );
}

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-1.5 py-4 lg:px-6 lg:py-0">
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd>{children}</dd>
  </div>
);

const Skill = ({ name, children }: { name: string; children: ReactNode }) => (
  <>
    <p className="truncate font-bold text-foreground" title={name}>{name}</p>
    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">{children}</p>
  </>
);

const Elo = ({ value }: { value: number }) => <span className="font-mono font-bold text-foreground">{value} Elo</span>;

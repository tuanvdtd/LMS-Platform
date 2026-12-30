'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { updatePreferences } from '@/lib/api/preferences';
import { STAGE_LABEL, type RoadmapNode, type RoadmapView } from '@/lib/roadmap';
import { MAX_FOLLOWED_TOPICS, OCCUPATION_LABEL } from '@/types/preferences';
import type { SkillsOverview } from '@/types/skills';
import { RoadmapEdges } from './roadmap-edges';
import { RoadmapLegend, RoadmapNodeButton } from './roadmap-node';

export function Roadmap({ view, overview, now, onBranch, onFollowed }: {
  view: RoadmapView;
  overview: SkillsOverview;
  now: number;
  onBranch: (key: string) => void;
  onFollowed: () => void;
}) {
  const { branch, stages, extras } = view;
  const { profile, followedTopicIds } = overview;
  const { branches, followedKey } = overview.roadmap!;
  const [active, setActive] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const required = useMemo(() => new Map(stages.flatMap((s) => s.required).map((n) => [n.id, n])), [stages]);
  const edges = useMemo(
    () => overview.edges.filter((e) => required.has(e.topicId) && required.has(e.requiresId)),
    [overview.edges, required],
  );
  const measured = stages.reduce((n, s) => n + s.measured, 0);
  const measurable = stages.reduce((n, s) => n + s.measurable, 0);
  const followedLabel = branches.find((b) => b.key === followedKey)?.label;

  const follow = async () => {
    if (!branch.followTopicId) return;
    const topicIds = [branch.followTopicId, ...followedTopicIds.filter((id) => id !== branch.followTopicId)];
    if (topicIds.length > MAX_FOLLOWED_TOPICS) {
      toast.error(`Bạn đã theo dõi đủ ${MAX_FOLLOWED_TOPICS} kỹ năng. Vui lòng bỏ bớt ở mục Đổi mục tiêu.`);
      return;
    }
    setSaving(true);
    try {
      await updatePreferences({ topicIds });
      toast.success(`Đã chuyển lộ trình sang hướng ${branch.label}`);
      onFollowed();
    } catch {
      toast.error('Không thể lưu hướng này. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const node = (n: RoadmapNode, where: string, compact = false) => (
    <RoadmapNodeButton
      key={n.id}
      node={n}
      where={where}
      requires={overview.edges.filter((e) => e.topicId === n.id).flatMap((e) => required.get(e.requiresId) ?? [])}
      unlocks={edges.filter((e) => e.requiresId === n.id).map((e) => required.get(e.topicId)!)}
      compact={compact}
      now={now}
      onActive={compact ? undefined : setActive}
    />
  );

  return (
    <section aria-labelledby="roadmap-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 id="roadmap-title" className="text-lg font-bold text-foreground">Lộ trình theo mục tiêu</h2>
        <p className="text-sm text-muted-foreground">
          {profile.occupation && profile.occupation !== 'other' ? OCCUPATION_LABEL[profile.occupation] : 'Dựa trên các kỹ năng bạn theo dõi'}
          {branch.label && `, hướng ${branch.label}`}. Đã đo {measured} trên {measurable} kỹ năng có bài đánh giá.
        </p>
      </div>

      {branches.length > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <ToggleGroup
            variant="outline"
            size="sm"
            className="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1 [scrollbar-width:none]"
            aria-label="Chọn hướng"
            value={[branch.key]}
            onValueChange={(v) => { if (v[0]) onBranch(v[0] as string); }}
          >
            {branches.map((b) => (
              <ToggleGroupItem key={b.key} value={b.key} className="max-sm:h-11 aria-pressed:border-primary/40 aria-pressed:bg-primary-soft aria-pressed:text-primary">
                {b.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {branch.key !== followedKey && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="text-sm text-muted-foreground">
                {followedLabel ? `Bạn đang theo dõi hướng ${followedLabel}.` : `Bạn chưa chọn hướng nào, đang xem hướng ${branch.label}.`}
              </p>
              <Button variant="outline" size="sm" className="max-sm:h-11" disabled={saving} onClick={follow}>
                {saving ? 'Đang lưu…' : 'Theo dõi hướng này'}
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="relative grid gap-8 lg:grid-cols-3 lg:gap-x-24 lg:pl-5">
        <RoadmapEdges edges={edges} active={active} />
        {stages.map((s, i) => (
          <section key={STAGE_LABEL[i]} aria-labelledby={`stage-${i}`} className="flex min-w-0 flex-col gap-4">
            <h3 id={`stage-${i}`} className="h-7 font-bold text-foreground">{STAGE_LABEL[i]}</h3>
            <ol className="flex flex-col gap-3 lg:gap-6">
              {s.required.map((n) => <li key={n.id}>{node(n, `Chặng ${STAGE_LABEL[i]}`)}</li>)}
            </ol>
            {s.optional.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-muted-foreground">Học thêm nếu cần</p>
                <ul className="flex flex-wrap gap-2">
                  {s.optional.map((n) => <li key={n.id}>{node(n, `Tuỳ chọn ở chặng ${STAGE_LABEL[i]}`, true)}</li>)}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>

      {extras.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold text-foreground">Bạn theo dõi thêm</h3>
          <ul className="flex flex-wrap gap-2">
            {extras.map((n) => <li key={n.id}>{node(n, 'Ngoài lộ trình đang xem', true)}</li>)}
          </ul>
        </div>
      )}
      <RoadmapLegend />
    </section>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { EmptyArt } from '@/components/shared/empty-art';
import { Button } from '@/components/ui/button';
import { getSkills } from '@/lib/api/skills';
import { roadmapView } from '@/lib/roadmap';
import type { SkillsOverview } from '@/types/skills';
import { LearnerGoal } from './learner-goal';
import { Roadmap } from './roadmap';
import { SkillAction } from './skill-parts';
import { SkillSummary } from './skill-summary';
import { SkillsSkeleton } from './skills-skeleton';
import { SkillsTable } from './skills-table';

export function SkillsView() {
  // `now` chốt lúc tải xong để render thuần (nhãn chờ 24h tính theo mốc này).
  const [data, setData] = useState<{ overview: SkillsOverview; now: number } | null>(null);
  const [error, setError] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [branchKey, setBranchKey] = useState<string | null>(null);

  useEffect(() => {
    getSkills().then(
      (overview) => { setData({ overview, now: Date.now() }); setError(false); },
      () => setError(true),
    );
  }, [nonce]);

  // Còn topic đang chờ 24h → tick lại (tối đa mỗi phút) để nhãn đếm xuống và nút mở khoá khi hết chờ.
  useEffect(() => {
    if (!data) return;
    const waits = data.overview.topics
      .map((t) => (t.nextAvailableAt ? new Date(t.nextAvailableAt).getTime() - data.now : 0))
      .filter((w) => w > 0);
    if (!waits.length) return;
    const id = setTimeout(
      () => setData((d) => d && { ...d, now: Date.now() }),
      Math.min(Math.min(...waits) + 500, 60_000),
    );
    return () => clearTimeout(id);
  }, [data]);

  if (error) {
    return (
      <div className="mx-auto max-w-screen-xl px-4 py-8">
        <h1 className="mb-4 text-2xl font-extrabold text-foreground">Hồ sơ năng lực</h1>
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-foreground">Không tải được hồ sơ năng lực.</p>
          <Button variant="outline" className="min-h-11 sm:min-h-9" onClick={() => { setError(false); setNonce((n) => n + 1); }}>
            Thử lại
          </Button>
        </div>
      </div>
    );
  }
  if (!data) return <SkillsSkeleton />;

  const { overview, now } = data;
  const { profile, topics } = overview;
  const view = roadmapView(overview, branchKey);
  const resume = topics.find((t) => t.inProgressAttemptId);
  // Bộ lọc "Theo mục tiêu" của bảng: kỹ năng bắt buộc của nhánh đang xem, rồi tới topic theo dõi thêm.
  const goalTopics = view ? [...view.stages.flatMap((s) => s.required), ...view.extras].flatMap((n) => n.skill ?? []) : [];
  const hasScore = topics.some((t) => t.pct !== null);

  return (
    <div className="mx-auto flex max-w-screen-xl flex-col gap-8 px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-2xl font-extrabold text-foreground">Hồ sơ năng lực</h1>
          <p className="text-sm text-muted-foreground">Kết quả từ các bài đánh giá kỹ năng bạn đã làm.</p>
        </div>
        <LearnerGoal {...profile} />
      </div>

      {!hasScore && topics.length > 0 && (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-8">
          <EmptyArt scene="Peak" className="mx-0 max-w-[260px] shrink-0" />
          <p className="max-w-prose text-sm text-muted-foreground">
            Mỗi bài đánh giá gồm 12 câu trong 15 phút, cho biết bạn đang vững hay yếu ở kỹ năng nào để chọn khoá học phù hợp.
            Làm xong một bài là hồ sơ này bắt đầu có điểm.
          </p>
        </div>
      )}

      {topics.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa có bài đánh giá nào.</p>
      ) : (
        <>
          {resume && (
            <div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary-soft p-4 sm:flex-row sm:items-center">
              <p className="flex-1 text-sm text-secondary-foreground">
                <strong className="font-bold text-foreground">Bạn đang làm dở bài {resume.name}.</strong> Đồng hồ vẫn chạy khi bạn rời trang.
              </p>
              <SkillAction t={resume} now={now} variant="default" />
            </div>
          )}
          <SkillSummary overview={overview} />
          {view && (
            <Roadmap
              view={view}
              overview={overview}
              now={now}
              onBranch={setBranchKey}
              onFollowed={() => setNonce((n) => n + 1)}
            />
          )}
          <SkillsTable key={view?.branch.key} overview={overview} goal={goalTopics} now={now} />
        </>
      )}
    </div>
  );
}

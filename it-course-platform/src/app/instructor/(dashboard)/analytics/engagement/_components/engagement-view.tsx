// src/app/instructor/(dashboard)/analytics/engagement/_components/engagement-view.tsx
'use client';

import { AlertTriangle, RotateCw, Users } from 'lucide-react';
import { EngagementBody as Loading, EngagementSkeleton } from '@/components/skeletons/engagement-skeleton';
import { Button } from '@/components/ui/button';
import { getEngagement } from '@/lib/api/analytics';
import { AnalyticsEmpty } from '../../_components/analytics-shell';
import { CourseScopedPage } from '../../_components/course-select';
import { useKeyed } from '../../_components/use-keyed';
import { ActivityChart } from './activity-chart';
import { EngagementKpis } from './engagement-kpis';
import { ProgressList } from './progress-list';

export function EngagementView() {
  return (
    <CourseScopedPage
      title="Hành vi học"
      description="Mức độ học tập của học viên và những bài học có nhiều người dừng lại."
      skeleton={<EngagementSkeleton />}
    >
      {(course) => <EngagementBody key={course.id} courseId={course.id} />}
    </CourseScopedPage>
  );
}

function EngagementBody({ courseId }: { courseId: string }) {
  const { data, error, reload } = useKeyed(courseId, getEngagement);
  if (error) {
    return (
      <AnalyticsEmpty icon={AlertTriangle} title="Không thể tải số liệu">
        <Button variant="outline" size="sm" onClick={reload}>
          <RotateCw data-icon="inline-start" /> Thử lại
        </Button>
      </AnalyticsEmpty>
    );
  }
  if (!data) return <Loading />;
  if (data.enrolled === 0) {
    return (
      <AnalyticsEmpty icon={Users} title="Khoá chưa có học viên">
        Số liệu sẽ được hiển thị khi có học viên ghi danh và học.
      </AnalyticsEmpty>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <EngagementKpis data={data} />
      <ActivityChart weekly={data.weekly} />
      <ProgressList courseId={courseId} progress={data.progress} />
    </div>
  );
}

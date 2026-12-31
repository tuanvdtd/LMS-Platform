import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AssessmentIntroSkeleton } from './_components/assessment-intro';
import { AssessmentView } from './_components/assessment-view';

export const metadata: Metadata = { title: 'Đánh giá kỹ năng | Aolumi' };

export default async function AssessmentPage({ params }: PageProps<'/skills/[topicSlug]'>) {
  const { topicSlug } = await params;
  // AssessmentView đọc ?attempt bằng useSearchParams → bọc Suspense.
  return (
    <Suspense fallback={<AssessmentIntroSkeleton />}>
      <AssessmentView topicSlug={topicSlug} />
    </Suspense>
  );
}

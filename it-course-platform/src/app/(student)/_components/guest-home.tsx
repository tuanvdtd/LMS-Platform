import { Suspense } from 'react';
import { CourseCardSkeleton } from '@/components/skeletons/course-card-skeleton';
import { getCategoryTree } from '@/lib/api/categories';
import { GuestFeatured } from './guest-featured';
import { GuestHero } from './guest-hero';
import { MotionProvider } from './guest-motion';
import { FaqSection, PainSection, ShowcaseSection, SignupSection, TeachSection } from './guest-sections';
import { COURSE_GRID } from '@/components/shared/catalog-course-card';

export async function GuestHome() {
  const categories = await getCategoryTree();
  return (
    <MotionProvider>
      <GuestHero />
      <PainSection />
      <ShowcaseSection />
      <Suspense fallback={<FeaturedFallback />}>
        <GuestFeatured categories={categories} />
      </Suspense>
      <TeachSection />
      <FaqSection />
      <SignupSection />
    </MotionProvider>
  );
}

function FeaturedFallback() {
  return (
    <div className="mx-auto w-full max-w-screen-xl px-4 py-16 lg:py-24" role="status" aria-busy="true" aria-label="Đang tải">
      <div className={COURSE_GRID}>
        {Array.from({ length: 4 }, (_, i) => <CourseCardSkeleton key={i} />)}
      </div>
    </div>
  );
}

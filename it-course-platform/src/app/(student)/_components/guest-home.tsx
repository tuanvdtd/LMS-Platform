import { Suspense } from 'react';
import { Be_Vietnam_Pro } from 'next/font/google';
import { getCourse } from '@/lib/api/catalog';
import { getCategoryTree } from '@/lib/api/categories';
import { SHOWCASE_SLUG } from '../teach/_components/teach-data';
import { StripSkeleton } from './course-strip';
import { GuestFeatured } from './guest-featured';
import { GuestHero } from './guest-hero';
import { CodeSection, FaqSection, PartsSection, SignupSection, SkillGapSection, TeachSection } from './guest-sections';

// Khai báo ở đây để bậc chữ 900 chỉ tải ở trang chủ khách.
const display = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: '900', variable: '--font-display' });

export async function GuestHome() {
  const [categories, course] = await Promise.all([getCategoryTree(), getCourse(SHOWCASE_SLUG).catch(() => null)]);
  return (
    <div className={display.variable}>
      <GuestHero />
      <SkillGapSection course={course} />
      <PartsSection />
      <CodeSection />
      <Suspense fallback={<div className="pt-[clamp(3.5rem,6.4vw,6.25rem)]"><StripSkeleton /></div>}>
        <GuestFeatured categories={categories} />
      </Suspense>
      <TeachSection />
      <FaqSection />
      <SignupSection />
    </div>
  );
}

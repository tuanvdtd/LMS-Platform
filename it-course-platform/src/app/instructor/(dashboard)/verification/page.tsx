import { PAGE } from '@/components/layout/instructor-page';
import type { Metadata } from 'next';
import { PremiumFlow } from './_components/premium-flow';

export const metadata: Metadata = { title: 'Giảng viên cao cấp | Aolumi' };

export default function InstructorVerificationPage() {
  return (
    <div className={PAGE}>
      <PremiumFlow />
    </div>
  );
}

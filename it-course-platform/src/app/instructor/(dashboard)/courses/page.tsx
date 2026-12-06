import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MyCourses } from './_components/my-courses';
import Loading from './loading';

export const metadata: Metadata = { title: 'Khoá học của tôi | Aolumi' };

export default function InstructorCoursesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <MyCourses />
    </Suspense>
  );
}

import SiteHeader from '@/components/layout/site-header';
import { NotFoundContent } from '@/components/shared/not-found-content';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-page flex-col justify-center"><NotFoundContent /></main>
    </>
  );
}

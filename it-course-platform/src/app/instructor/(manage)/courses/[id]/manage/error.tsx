'use client';

import { ServerErrorContent } from '@/components/shared/server-error-content';

export default function CourseManageError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ServerErrorContent error={error} retry={retry} home={{ href: '/instructor/courses', label: 'Về danh sách khoá' }} />;
}

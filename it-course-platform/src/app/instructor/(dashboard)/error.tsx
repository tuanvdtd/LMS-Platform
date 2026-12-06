'use client';

import { ServerErrorContent } from '@/components/shared/server-error-content';

export default function InstructorDashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex-1 overflow-y-auto">
      <ServerErrorContent error={error} retry={retry} home={{ href: '/instructor', label: 'Về Tổng quan' }} />
    </div>
  );
}

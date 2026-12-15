'use client';

import { ServerErrorContent } from '@/components/shared/server-error-content';

export default function StudentError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex min-h-page flex-col justify-center">
      <ServerErrorContent error={error} retry={retry} />
    </div>
  );
}

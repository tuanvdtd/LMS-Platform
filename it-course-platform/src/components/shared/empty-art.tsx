'use client';

import dynamic from 'next/dynamic';
import type { EmptyScene } from '@/components/shared/lumi-moment';
import { cn } from '@/lib/utils';

const EmptyLumi = dynamic(() => import('@/components/shared/lumi-moment').then((m) => m.EmptyLumi), { ssr: false });

export function EmptyArt({ scene, className }: { scene: EmptyScene; className?: string }) {
  return (
    <div aria-hidden className={cn('mx-auto aspect-[90/41] w-full max-w-[300px]', className)}>
      <EmptyLumi scene={scene} className="size-full" />
    </div>
  );
}

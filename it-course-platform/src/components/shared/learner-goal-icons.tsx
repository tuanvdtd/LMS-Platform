import {
  BrainCircuit, Bug, ChartColumn, Database, Ellipsis, Gamepad2, Infinity as InfinityIcon, Layers,
  Monitor, Network, Server, Smartphone, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Occupation } from '@/types/preferences';

export const OCCUPATION_ICON: Record<Occupation, LucideIcon> = {
  frontend_developer: Monitor,
  backend_developer: Server,
  fullstack_developer: Layers,
  mobile_developer: Smartphone,
  devops_engineer: InfinityIcon,
  data_engineer: Database,
  data_analyst: ChartColumn,
  ml_engineer: BrainCircuit,
  qa_engineer: Bug,
  software_architect: Network,
  game_developer: Gamepad2,
  other: Ellipsis,
};

// Ba vạch giống biển mốc "Trình độ" trong cảnh Lumi
export function LevelBars({ n, className }: { n: number; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={cn('size-5', className)}>
      {[6, 10, 14].map((h, i) => (
        <rect key={h} x={2.5 + i * 5.5} y={17 - h} width={4} height={h} rx={1.5} fill="currentColor" opacity={i < n ? 1 : 0.28} />
      ))}
    </svg>
  );
}

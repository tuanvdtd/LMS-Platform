import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export const textLink =
  'shrink-0 rounded-sm text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50';

export function SectionHead({ id, title, sub, href, linkLabel = 'Xem tất cả' }: {
  id: string;
  title: string;
  sub?: React.ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="text-xl font-bold text-foreground">{title}</h2>
        {href && (
          <Link href={href} className={`flex items-center gap-1 ${textLink}`}>
            {linkLabel} <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        )}
      </div>
      {sub && <p className="mt-1 text-sm text-pretty text-secondary-foreground">{sub}</p>}
    </div>
  );
}

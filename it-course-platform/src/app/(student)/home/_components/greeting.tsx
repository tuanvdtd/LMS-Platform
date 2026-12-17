import Link from 'next/link';
import { Target } from 'lucide-react';
import { OCCUPATION_ICON } from '@/components/shared/learner-goal-icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { initials } from '@/lib/initials';
import { OCCUPATION_LABEL, type Preferences } from '@/types/preferences';

// Hai từ cuối: tên đệm + tên với tên Việt, đủ cả họ tên với tên nước ngoài hai từ.
const shortName = (name: string) => name.trim().split(/\s+/).slice(-2).join(' ');

// occupation undefined = không đọc được mục tiêu: chỉ chào, không khẳng định "chưa chọn nghề".
export function Greeting({ user, occupation }: { user: { name: string; image?: string | null }; occupation: Preferences['occupation'] | undefined }) {
  const Icon = occupation ? OCCUPATION_ICON[occupation] : Target;
  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-14">
        {user.image && <AvatarImage src={user.image} alt="" />}
        <AvatarFallback className="text-lg font-bold">{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight break-words text-foreground">Chào {shortName(user.name)}</h1>
        {occupation !== undefined && (
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-secondary-foreground">
            <Icon className="size-4 text-primary" aria-hidden />
            {occupation ? OCCUPATION_LABEL[occupation] : 'Chưa chọn nghề'}
            <Link
              href="/onboarding?redirect=/"
              className="rounded-sm px-1 py-0.5 font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {occupation ? <>Đổi<span className="sr-only"> mục tiêu</span></> : 'Chọn mục tiêu'}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export function GreetingSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="size-14 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-52" />
      </div>
    </div>
  );
}

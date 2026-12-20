'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  Award,
  BookOpen,
  ChartColumn,
  CircleUser,
  Compass,
  House,
  LogOut,
  MessageCircle,
  Moon,
  Newspaper,
  PenLine,
  Presentation,
  ReceiptText,
  Search,
  Settings,
  ShoppingCart,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react';
import { CountBadge } from '@/components/shared/count-badge';
import { LogoMark } from '@/components/shared/logo-mark';
import { CourseSearch } from '@/components/layout/course-search';
import { ExploreMenu } from '@/components/layout/explore-menu';
import { NotificationPanel } from '@/components/layout/notification-panel';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartStore } from '@/lib/cart-store';
import { useEnrollmentStore } from '@/lib/enrollment-store';
import { initials } from '@/lib/initials';
import { isInstructor, myPostsHref, teachHref } from '@/lib/instructor-role';
import { hasBottomTabs, isNavActive, nextBarHidden } from '@/lib/member-nav';
import { useMessageStore } from '@/lib/message-store';
import { cn } from '@/lib/utils';
import type { CategoryNode } from '@/types';

type Member = { id: string; name: string; email: string; image?: string | null; role?: string | null };
type NavLink = { icon: LucideIcon; label: string; short?: string; to: string };

const HOME: NavLink = { icon: House, label: 'Trang chủ', to: '/' };
const EXPLORE: NavLink = { icon: Compass, label: 'Khám phá', to: '/courses' };
const LEARNING: NavLink = { icon: BookOpen, label: 'Học tập của tôi', short: 'Học tập', to: '/my-learning' };
const SKILLS: NavLink = { icon: ChartColumn, label: 'Hồ sơ năng lực', short: 'Năng lực', to: '/skills' };
const BLOG: NavLink = { icon: Newspaper, label: 'Bài viết', to: '/blog' };
const MESSAGES: NavLink = { icon: MessageCircle, label: 'Tin nhắn', to: '/messages' };
const CERTIFICATES: NavLink = { icon: Award, label: 'Chứng chỉ', to: '/certificates' };
const ORDERS: NavLink = { icon: ReceiptText, label: 'Lịch sử mua hàng', to: '/orders' };
const SETTINGS: NavLink = { icon: Settings, label: 'Cài đặt', to: '/settings' };

const RAIL_MAIN = [HOME, EXPLORE, LEARNING, SKILLS, BLOG, MESSAGES];
const RAIL_FOOT = [CERTIFICATES, SETTINGS];
const TABS = [HOME, EXPLORE, LEARNING, SKILLS];
const MORE = [MESSAGES, BLOG, CERTIFICATES, ORDERS, SETTINGS];

const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
const iconBtn = `relative flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-muted ${FOCUS}`;

// Khung của học viên đã đăng nhập: thanh dọc (lg), thanh trên, thanh tab dưới (< lg).
// user còn trống trong lúc tải phiên: khung vẫn dựng để không nhảy, phần cần user hiện sau.
export function MemberNav({
  categories,
  user,
  canWritePosts,
  onSignOut,
}: {
  categories: CategoryNode[];
  user: Member | undefined;
  canWritePosts: boolean;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    useCartStore.getState().load().catch(() => {});
    return () => {
      useCartStore.getState().reset();
      useEnrollmentStore.getState().reset();
    };
  }, [userId]);

  return (
    <>
      <TopBar categories={categories} user={user} canWritePosts={canWritePosts} onSignOut={onSignOut} />
      <Rail pathname={pathname} />
      {hasBottomTabs(pathname) && <BottomTabs pathname={pathname} user={user} canWritePosts={canWritePosts} onSignOut={onSignOut} />}
    </>
  );
}

function useHideBarOnScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let hidden = false;
    const onScroll = () => {
      const y = window.scrollY;
      const next = nextBarHidden(hidden, y, last);
      if (Math.abs(y - last) >= 8) last = y;
      if (next === hidden) return;
      hidden = next;
      root.toggleAttribute('data-bar-hidden', hidden);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      root.removeAttribute('data-bar-hidden');
    };
  }, []);
}

function TopBar({
  categories,
  user,
  canWritePosts,
  onSignOut,
}: {
  categories: CategoryNode[];
  user: Member | undefined;
  canWritePosts: boolean;
  onSignOut: () => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const cartCount = useCartStore((s) => s.cart?.items.length ?? 0);
  useHideBarOnScroll();

  return (
    <header data-member-bar className="sticky top-0 z-50 hidden border-b bg-card transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none member:block">
      <div className="flex h-[calc(var(--header-h)-1px)] items-center gap-3 pr-2 pl-4 lg:px-5">
        <Link href="/" className={cn('flex items-center gap-2 rounded-md lg:hidden', FOCUS)}>
          <LogoMark className="h-7" />
          <span className="text-lg font-semibold">aolumi</span>
        </Link>

        <div className="hidden flex-1 lg:block" />
        <CourseSearch
          className="hidden w-full max-w-160 lg:flex"
          leading={<ExploreMenu categories={categories} label="Danh mục" triggerClassName="h-9 rounded-full bg-card px-3 text-primary shadow-sm hover:bg-card hover:text-primary-hover aria-expanded:bg-card" />}
        />

        <div className="ml-auto flex items-center lg:ml-0 lg:flex-1 lg:justify-end lg:gap-1">
          <button
            type="button"
            className={cn(iconBtn, 'lg:hidden')}
            onClick={() => setSearchOpen((o) => !o)}
            aria-label={searchOpen ? 'Đóng tìm kiếm' : 'Mở tìm kiếm'}
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
          </button>
          <Link href="/cart" className={iconBtn} aria-label={`Giỏ hàng (${cartCount} khoá)`}>
            <ShoppingCart className="size-5 lg:size-5.5" />
            <CountBadge count={cartCount} />
          </Link>
          <NotificationPanel isInstructor={isInstructor(user)} sideOffset={12} triggerClassName="inline-flex" showCount />
          <div className="ml-1 hidden lg:block">
            {user ? <AccountMenu user={user} canWritePosts={canWritePosts} onSignOut={onSignOut} /> : <Skeleton className="size-9 rounded-full" />}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t px-4 py-2 lg:hidden">
          <CourseSearch autoFocus onSubmitted={() => setSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}

function UserAvatar({ user, className }: { user: Member; className?: string }) {
  return (
    <Avatar className={className}>
      {user.image && <AvatarImage src={user.image} alt="" />}
      <AvatarFallback className="bg-primary-soft text-xs font-semibold text-primary">{initials(user.name)}</AvatarFallback>
    </Avatar>
  );
}

function AccountMenu({ user, canWritePosts, onSignOut }: { user: Member; canWritePosts: boolean; onSignOut: () => void }) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === 'dark';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<button type="button" aria-label="Menu tài khoản" className={cn('flex rounded-full', FOCUS)} />}>
        <UserAvatar user={user} className="size-9" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={12} positionMethod="fixed" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href={`/u/${user.id}`} />}>
            <CircleUser />
            Trang cá nhân
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={ORDERS.to} />}>
            <ReceiptText />
            {ORDERS.label}
          </DropdownMenuItem>
          {canWritePosts && (
            <DropdownMenuItem render={<Link href={myPostsHref(user)} />}>
              <PenLine />
              Bài viết của tôi
            </DropdownMenuItem>
          )}
          <DropdownMenuItem closeOnClick={false} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            {dark ? <Sun /> : <Moon />}
            {dark ? 'Giao diện sáng' : 'Giao diện tối'}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem className="text-primary focus:text-primary" render={<Link href={teachHref(user)} />}>
            <Presentation />
            Chuyển sang Giảng viên
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={onSignOut}>
            <LogOut />
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const RAIL_EASE = 'duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] rail-open:delay-100 motion-reduce:transition-none';

// Bung ra đè lên nội dung (không đẩy trang) khi di chuột hoặc Tab bàn phím vào. Chờ 100ms để lướt chuột ngang qua không bật.
// Lớp trong luôn rộng đủ và chỉ mở dần vùng cắt: icon đứng yên, trình duyệt không phải dàn lại bố cục ở từng khung hình.
function Rail({ pathname }: { pathname: string }) {
  // Bấm xong thì thu lại ngay, không che trang vừa mở; chuột rời đi rồi vào lại mới bung tiếp.
  const [shut, setShut] = useState(false);
  const unread = useMessageStore((s) => s.unread.student);
  const label = cn('whitespace-nowrap opacity-0 transition-opacity rail-open:opacity-100', RAIL_EASE);

  const item = (l: NavLink) => {
    const active = isNavActive(pathname, l.to);
    const count = l === MESSAGES ? unread : 0;
    const tone = active ? 'bg-background shadow-sm ring-1 ring-border/70' : 'group-hover/item:bg-background/70';
    return (
      <li key={l.to}>
        <Link
          href={l.to}
          onClick={() => setShut(true)}
          aria-current={active ? 'page' : undefined}
          className={cn('group/item relative flex h-11 items-center rounded-lg text-sm', FOCUS)}
        >
          {/* Nền mục: ô vuông quanh icon lúc thu, cả hàng lúc bung; đổi bằng opacity để không dàn lại bố cục */}
          <span aria-hidden className={cn('absolute inset-y-0 left-0 w-12 rounded-lg transition-opacity rail-open:opacity-0', RAIL_EASE, tone)} />
          <span aria-hidden className={cn('absolute inset-0 rounded-lg opacity-0 transition-opacity rail-open:opacity-100', RAIL_EASE, tone)} />
          <span className="relative ml-3.5 shrink-0">
            <l.icon className={cn('size-5', active ? 'text-primary' : 'text-secondary-foreground')} aria-hidden />
            <CountBadge count={count} className="-top-1.5 -right-2 ring-secondary" />
          </span>
          <span className={cn('relative ml-3.5', active ? 'font-semibold text-foreground' : 'font-medium text-secondary-foreground', label)}>
            {l.label}
            {count > 0 && <span className="sr-only">, {count} cuộc chưa đọc</span>}
          </span>
        </Link>
      </li>
    );
  };

  return (
    <nav
      aria-label="Điều hướng học viên"
      data-shut={shut || undefined}
      onPointerLeave={() => setShut(false)}
      className="group/rail fixed inset-y-0 left-0 z-50 hidden w-16 border-r bg-secondary member:lg:block"
    >
      <div
        className={cn(
          'flex h-full w-56 flex-col overflow-y-auto bg-secondary px-2 pb-3 [scrollbar-width:none] [clip-path:inset(0_calc(100%-4rem+1px)_0_0)] transition-[clip-path,box-shadow] rail-open:shadow-xl rail-open:[clip-path:inset(0_-3rem_0_0)]',
          RAIL_EASE,
        )}
      >
        <Link href="/" onClick={() => setShut(true)} aria-label="aolumi, trang chủ" className={cn('mt-2.5 mb-3 flex h-11 shrink-0 items-center rounded-lg pl-2', FOCUS)}>
          <LogoMark className="h-7 shrink-0" />
          <span className={cn('ml-2.5 text-lg font-semibold', label)}>aolumi</span>
        </Link>
        <ul className="flex flex-col gap-1">{RAIL_MAIN.map(item)}</ul>
        <ul className="mt-auto flex flex-col gap-1 pt-4">{RAIL_FOOT.map(item)}</ul>
      </div>
    </nav>
  );
}

function BottomTabs({
  pathname,
  user,
  canWritePosts,
  onSignOut,
}: {
  pathname: string;
  user: Member | undefined;
  canWritePosts: boolean;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const unread = useMessageStore((s) => s.unread.student);
  const close = () => setOpen(false);
  const tab = `flex flex-1 flex-col items-center justify-center gap-1 text-[11px] leading-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset`;
  const tone = (active: boolean) => (active ? 'font-semibold text-primary' : 'font-medium text-muted-foreground');
  const inMore = MORE.some((l) => isNavActive(pathname, l.to)) || (!!user && isNavActive(pathname, `/u/${user.id}`));
  const row = 'flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground';

  return (
    <>
      <nav aria-label="Thanh điều hướng dưới" data-bottom-tabs className="fixed inset-x-0 bottom-0 z-40 hidden h-[calc(3.75rem+env(safe-area-inset-bottom))] border-t bg-card pb-[env(safe-area-inset-bottom)] member:max-lg:flex">
        {TABS.map((l) => {
          const active = isNavActive(pathname, l.to);
          return (
            <Link key={l.to} href={l.to} aria-current={active ? 'page' : undefined} className={cn(tab, tone(active))}>
              <l.icon className="size-5.5" aria-hidden />
              {l.short ?? l.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={!user}
          aria-haspopup="dialog"
          aria-label={unread > 0 ? `Tôi, ${unread} tin nhắn chưa đọc` : undefined}
          className={cn(tab, tone(inMore))}
        >
          <span className="relative">
            {user ? <UserAvatar user={user} className="size-5.5 [&_[data-slot=avatar-fallback]]:text-[9px]" /> : <Skeleton className="size-5.5 rounded-full" />}
            {unread > 0 && <span aria-hidden className="absolute -top-0.5 -right-1 size-2.5 rounded-full bg-[var(--accent)] ring-2 ring-card" />}
          </span>
          Tôi
        </button>
      </nav>

      {user && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" className="max-h-[85dvh] gap-0 overflow-y-auto rounded-t-2xl px-3 pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <SheetTitle className="sr-only">Tài khoản</SheetTitle>
            <Link href={`/u/${user.id}`} onClick={close} className={cn('mr-10 flex items-center gap-3 rounded-lg px-3 py-2', FOCUS)}>
              <UserAvatar user={user} className="size-10" />
              <span className="min-w-0">
                <span className="block truncate text-base font-semibold">{user.name}</span>
                <span className="block text-sm text-muted-foreground">Xem trang cá nhân</span>
              </span>
            </Link>
            <ul className="mt-2 border-t pt-2">
              {MORE.map((l) => (
                <li key={l.to}>
                  <Link href={l.to} onClick={close} aria-current={isNavActive(pathname, l.to) ? 'page' : undefined} className={cn(row, 'aria-[current=page]:bg-muted')}>
                    <l.icon aria-hidden />
                    {l.label}
                    {l === MESSAGES && unread > 0 && (
                      <span className="relative ml-auto size-5">
                        <CountBadge count={unread} />
                        <span className="sr-only">{unread} cuộc chưa đọc</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
              {canWritePosts && (
                <li>
                  <Link href={myPostsHref(user)} onClick={close} className={row}>
                    <PenLine aria-hidden />
                    Bài viết của tôi
                  </Link>
                </li>
              )}
            </ul>
            <div className="mt-2 border-t pt-2">
              <Link href={teachHref(user)} onClick={close} className={cn(row, 'text-primary [&>svg]:text-primary')}>
                <Presentation aria-hidden />
                Chuyển sang Giảng viên
              </Link>
              <ThemeToggle className={row} />
              <button
                type="button"
                onClick={() => {
                  close();
                  onSignOut();
                }}
                className={cn(row, 'text-destructive [&>svg]:text-destructive')}
              >
                <LogOut aria-hidden />
                Đăng xuất
              </button>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

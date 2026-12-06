'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  DollarSign,
  FileCheck,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  MessagesSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Settings,
  ShieldCheck,
  Sun,
  User,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { LogoMark } from '@/components/shared/logo-mark';
import { authClient } from '@/lib/auth-client';
import { useMessageStore } from '@/lib/message-store';
import { badgeText } from '@/lib/messages';
import { cn } from '@/lib/utils';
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
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { NotificationPanel } from '@/components/layout/notification-panel';
import { SignOutDialog } from '@/components/layout/sign-out-dialog';

type NavLink = { icon: LucideIcon; label: string; to: string; external?: true; unread?: true };

const GROUPS: { label: string; links: NavLink[] }[] = [
  { label: '', links: [{ icon: LayoutDashboard, label: 'Tổng quan', to: '/instructor' }] },
  {
    label: 'Giảng dạy',
    links: [
      { icon: BookOpen, label: 'Khoá học', to: '/instructor/courses' },
      { icon: FolderOpen, label: 'Thư viện file', to: '/instructor/library' },
      { icon: PenLine, label: 'Bài viết', to: '/posts', external: true },
    ],
  },
  {
    label: 'Trao đổi',
    links: [
      { icon: MessageCircle, label: 'Hỏi đáp (Q&A)', to: '/instructor/qa' },
      { icon: MessagesSquare, label: 'Tin nhắn riêng', to: '/instructor/messages', unread: true },
    ],
  },
  {
    label: 'Phân tích',
    links: [
      { icon: DollarSign, label: 'Doanh thu', to: '/instructor/analytics/revenue' },
      { icon: Activity, label: 'Hành vi học', to: '/instructor/analytics/engagement' },
      { icon: FileCheck, label: 'Bài kiểm tra', to: '/instructor/analytics/assessments' },
      { icon: Users, label: 'Học viên', to: '/instructor/analytics/students' },
    ],
  },
];

// '/instructor' là trang gốc nên phải khớp chính xác, không thì sáng ở mọi trang.
const isActive = (pathname: string, to: string) => pathname === to || (to !== '/instructor' && pathname.startsWith(to + '/'));

// Khung chỉ dựng ở client (layout /instructor chờ phiên đăng nhập) nên đọc localStorage ngay lúc tạo store không lệch hydrate.
const useSidebarPref = create<{ collapsed: boolean; toggle: () => void }>()(
  persist((set) => ({ collapsed: false, toggle: () => set((s) => ({ collapsed: !s.collapsed })) }), { name: 'instructor-sidebar' }),
);

const EASE = 'duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none';
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
const inkBtn = `inline-flex shrink-0 items-center justify-center rounded-md text-ink-foreground transition-colors hover:bg-ink-hover ${FOCUS}`;

export function InstructorShell({ children }: { children: React.ReactNode }) {
  const [signOutOpen, setSignOutOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <TopBar onSignOut={() => setSignOutOpen(true)} />
      <div className="flex flex-1">
        <Suspense fallback={<SidebarFrame />}>
          <Sidebar />
        </Suspense>
        {children}
      </div>
      <SignOutDialog open={signOutOpen} onOpenChange={setSignOutOpen} />
    </div>
  );
}

function TopBar({ onSignOut }: { onSignOut: () => void }) {
  const collapsed = useSidebarPref((s) => s.collapsed);

  return (
    <header className="sticky top-0 z-40 flex h-14 bg-ink text-ink-foreground">
      {/* lg: rộng đúng bằng thanh bên, viền phải nối liền viền thanh bên → header chia hai cột như phần dưới. */}
      <div
        className={cn(
          'flex shrink-0 items-center gap-1 px-2 transition-[width] lg:border-r lg:border-ink-border lg:px-0',
          EASE,
          collapsed ? 'lg:w-14 lg:justify-center' : 'lg:w-60 lg:px-3',
        )}
      >
        <div className="lg:hidden">
          <Suspense fallback={<span className={cn(inkBtn, 'size-10')} aria-hidden><Menu className="size-5" /></span>}>
            <MobileNav />
          </Suspense>
        </div>
        <Link href="/instructor" aria-label="Tổng quan giảng viên" className={cn(inkBtn, 'h-10 gap-2 px-1.5')}>
          <LogoMark className="h-7" />
          <span className={cn('text-base font-semibold', collapsed && 'lg:sr-only')}>aolumi</span>
        </Link>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-1 pr-2 sm:pr-4">
        <RoleSwitch className="hidden lg:flex" />
        <span className="mx-2 hidden h-5 w-px bg-ink-border lg:block" aria-hidden />
        <NotificationPanel isInstructor sideOffset={8} triggerClassName="inline-flex hover:bg-ink-hover aria-expanded:bg-ink-hover [&_svg]:text-ink-foreground" />
        <AccountMenu onSignOut={onSignOut} />
      </div>
    </header>
  );
}

function RoleSwitch({ className }: { className?: string }) {
  return (
    <nav aria-label="Chuyển khu" className={cn('h-8 items-center rounded-full bg-ink-hover p-0.5 text-sm', className)}>
      <span aria-current="page" className="flex h-7 flex-1 items-center justify-center rounded-full bg-ink-foreground px-3 font-semibold whitespace-nowrap text-ink">
        Giảng viên
      </span>
      <Link
        href="/"
        className={cn('flex h-7 flex-1 items-center justify-center rounded-full px-3 font-medium whitespace-nowrap text-ink-muted transition-colors hover:text-ink-foreground', FOCUS)}
      >
        Học viên
      </Link>
    </nav>
  );
}

function SidebarFrame({ children }: { children?: React.ReactNode }) {
  const collapsed = useSidebarPref((s) => s.collapsed);
  return (
    <aside
      className={cn(
        'sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 flex-col border-r bg-secondary transition-[width] lg:flex',
        EASE,
        collapsed ? 'w-14' : 'w-60',
      )}
    >
      {children}
    </aside>
  );
}

function Sidebar() {
  const collapsed = useSidebarPref((s) => s.collapsed);
  const toggle = useSidebarPref((s) => s.toggle);

  return (
    <SidebarFrame>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <NavItems collapsed={collapsed} />
      </div>
      <div className={cn('border-t py-2', collapsed ? 'px-2' : 'px-3')}>
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          title={collapsed ? 'Mở rộng thanh bên' : undefined}
          className={cn(
            'flex h-9 w-full items-center gap-2.5 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground',
            FOCUS,
            collapsed ? 'justify-center' : 'px-2.5',
          )}
        >
          {collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
          {!collapsed && 'Thu gọn'}
        </button>
      </div>
    </SidebarFrame>
  );
}

function NavItems({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const unread = useMessageStore((s) => s.unreadCount);
  const unreadText = badgeText(unread);

  return (
    <nav aria-label="Điều hướng giảng viên" className={cn('flex flex-col gap-4 py-3', collapsed ? 'px-2' : 'px-3')}>
      {GROUPS.map((g) => (
        <div key={g.label || 'root'} className="flex flex-col gap-0.5">
          {g.label &&
            (collapsed ? (
              <div className="mx-2 mb-1.5 h-px bg-border" aria-hidden />
            ) : (
              <p className="px-2.5 pb-1 text-xs font-medium text-muted-foreground">{g.label}</p>
            ))}
          {g.links.map((l) => {
            const active = !l.external && isActive(pathname, l.to);
            const badge = l.unread ? unreadText : null;
            return (
              <Link
                key={l.to}
                href={l.to}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                aria-label={collapsed ? (badge ? `${l.label}, ${unread} chưa đọc` : l.label) : undefined}
                title={collapsed ? l.label : undefined}
                className={cn(
                  'relative flex h-9 items-center gap-2.5 rounded-md text-sm transition-colors',
                  FOCUS,
                  collapsed ? 'justify-center' : 'px-2.5',
                  // bg-background chứ không bg-card: ở theme tối card trùng màu thanh bên.
                  active
                    ? 'bg-background font-semibold text-foreground shadow-sm ring-1 ring-border/70 [&>svg:first-child]:text-primary'
                    : 'font-medium text-foreground/80 hover:bg-background/60 hover:text-foreground',
                )}
              >
                <l.icon className="size-4 shrink-0" aria-hidden />
                {!collapsed && <span className="min-w-0 flex-1 truncate">{l.label}</span>}
                {!collapsed && l.external && (
                  <>
                    <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="sr-only">(sang khu bài viết)</span>
                  </>
                )}
                {badge && !collapsed && (
                  <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-xs leading-5 font-semibold text-primary-foreground tabular-nums" aria-label={`${unread} chưa đọc`}>
                    {badge}
                  </span>
                )}
                {badge && collapsed && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-secondary" aria-hidden />}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function AccountMenu({ onSignOut }: { onSignOut: () => void }) {
  const { data: session } = authClient.useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const user = session?.user;
  if (!user) return null;
  const dark = resolvedTheme === 'dark';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<button type="button" aria-label="Menu tài khoản" className={cn('ml-1 shrink-0 rounded-full', FOCUS)} />}>
        <Avatar className="size-8">
          {user.image && <AvatarImage src={user.image} alt="" />}
          <AvatarFallback className="text-xs">{user.name.slice(0, 2)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/instructor/profile" />}>
            <User />
            Tài khoản nhận tiền
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/instructor/verification" />}>
            <ShieldCheck />
            Giảng viên cao cấp
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/settings" />}>
            <Settings />
            Cài đặt
          </DropdownMenuItem>
          <DropdownMenuItem closeOnClick={false} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            {dark ? <Sun /> : <Moon />}
            {dark ? 'Giao diện sáng' : 'Giao diện tối'}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onSignOut}>
          <LogOut />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileNav() {
  const [open, setOpen] = useState(false);
  const unread = useMessageStore((s) => s.unreadCount);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <button type="button" onClick={() => setOpen(true)} className={cn(inkBtn, 'relative size-10')} aria-label={unread > 0 ? `Mở menu, ${unread} tin nhắn chưa đọc` : 'Mở menu'}>
        <Menu className="size-5" />
        {unread > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-ink" aria-hidden />}
      </button>
      <SheetContent side="left" className="gap-0 overflow-y-auto bg-secondary p-0 data-[side=left]:w-72" showCloseButton={false}>
        <SheetTitle className="sr-only">Điều hướng giảng viên</SheetTitle>
        <div className="flex flex-col gap-3 bg-ink px-3 pt-2 pb-3 text-ink-foreground">
          <div className="flex h-10 items-center justify-between">
            <span className="flex items-center gap-2 px-1.5">
              <LogoMark className="h-7" />
              <span className="text-base font-semibold">aolumi</span>
            </span>
            <SheetClose render={<button type="button" className={cn(inkBtn, 'size-10')} aria-label="Đóng" />}>
              <X className="size-5" />
            </SheetClose>
          </div>
          <RoleSwitch className="flex" />
        </div>
        <NavItems collapsed={false} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

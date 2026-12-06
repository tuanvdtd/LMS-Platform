import { InstructorShell } from '@/components/layout/instructor-shell';

// Trang quản lý khoá ((manage)) toàn màn hình, không dùng layout này.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <InstructorShell>{children}</InstructorShell>;
}

---
name: Aolumi
description: Nền tảng khoá học IT chấm bài tự động và gợi ý theo năng lực thực tế
colors:
  primary: "#2563eb"
  primary-hover: "#1d4ed8"
  primary-soft: "#eff6ff"
  brand-accent: "#f97316"
  brand-accent-strong: "#c2410c"
  brand-accent-soft: "#fff7ed"
  tertiary: "#7c3aed"
  tertiary-soft: "#f5f3ff"
  success: "#15803d"
  success-soft: "#f0fdf4"
  success-border: "#bbf7d0"
  warning: "#b45309"
  warning-soft: "#fffbeb"
  warning-border: "#fde68a"
  danger: "#b91c1c"
  danger-soft: "#fef2f2"
  danger-border: "#fecaca"
  destructive: "#ef4444"
  rating: "#f59e0b"
  skill-weak: "#ef4444"
  skill-mid: "#eab308"
  skill-strong: "#22c55e"
  ink: "#0f172a"
  ink-foreground: "#f8fafc"
  ink-muted: "#94a3b8"
  ink-border: "#334155"
  background: "#ffffff"
  foreground: "#0f172a"
  secondary: "#eef3fa"
  secondary-foreground: "#334155"
  muted: "#f6f8fc"
  muted-foreground: "#586a82"
  ui-accent: "#eaf1fe"
  ui-accent-foreground: "#1e40af"
  tone-blue: "#1d4ed8"
  tone-blue-soft: "#e6eefe"
  tone-violet: "#6d28d9"
  tone-violet-soft: "#f0eafe"
  tone-teal: "#0f766e"
  tone-teal-soft: "#e0f5f2"
  tone-rose: "#be123c"
  tone-rose-soft: "#fde9ee"
  border: "#e2e8f0"
typography:
  display:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "3.25rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "18px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "64px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-accent:
    backgroundColor: "{colors.brand-accent-strong}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  input:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "4px 10px"
    height: "36px"
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
  badge-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  ink-bar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ink-foreground}"
    height: "60px"
---

# Design System: Aolumi

<!-- impeccable:design-map -->
Name: Aolumi
Colors: primary #2563eb, primary-hover #1d4ed8, primary-soft #eff6ff, brand-accent #f97316, brand-accent-strong #c2410c, brand-accent-soft #fff7ed, tertiary #7c3aed, tertiary-soft #f5f3ff, success #15803d, success-soft #f0fdf4 (+33 more in the frontmatter)
Fonts: Be Vietnam Pro (display, headline, title, body, label); JetBrains Mono (code)
Spacing: xs 4px, sm 8px, md 16px, lg 24px, xl 32px, section 64px
Radius: sm 6px, md 8px, lg 10px, xl 14px, 2xl 18px, full 9999px
North Star: "The Transparent Scorecard"
Rules:
- The Meaning-First Rule. Màu ngữ nghĩa chỉ xuất hiện khi trạng thái đó có thật.
- The Paired-Signal Rule. Mọi trạng thái màu đều có chữ hoặc icon đi kèm (✓ Accepted, đồng hồ cát Chờ duyệt).
- The Token-Only Rule. Component không viết `bg-green-100`, `text-blue-600` hay mã hex.
- The Machine-Voice Rule. Mono chỉ dùng cho thứ máy sinh ra hoặc đo được.
- The Balanced-Heading Rule. h1–h3 tự cân dòng (`text-wrap: balance`).
- The Lift-On-Intent Rule. Bề mặt phẳng khi nghỉ.
Elevation:
- Nghỉ: shadow-sm
- Nâng: shadow-md
- Nổi: shadow-lg
- Nút đặc: shadow-brand
- Lơ lửng: shadow-xl
Don't:
- Don't dùng class màu Tailwind thô (`bg-green-100`, `text-blue-600`) hay mã hex trong component.
- Don't viết `dark:` để đổi màu trong component.
- Don't dùng màu thang năng lực (`skill-*`) làm màu chữ, vì không đạt 4.5:1 trên nền trắng.
- Don't đặt nhãn kicker / eyebrow nhỏ viết hoa phía trên tiêu đề.
- Don't dùng gradient chữ, kính mờ trang trí, viền màu dày bên trái card, hay bóng cứng không nhoè.
- Don't dùng hai nút cam trên một màn hình.
- Don't đổi viền card sang xanh khi hover.
- Don't hiện % thành thạo topic suy ra từ quiz hay bài code trong khoá.
Map: it-course-platform/src/components/shared/
Map: it-course-platform/src/lib/date.ts
Map: it-course-platform/public/rive/guest-home.riv
Map: it-course-platform/public/rive/celebrate.riv
Map: it-course-platform/public/rive/lumi.riv
Map: it-course-platform/public/rive/auth.riv
Map: it-course-platform/public/rive/checkout.riv
Map: it-course-platform/public/rive/onboarding.riv
Full: .impeccable/design-full.md (read a section when you need its detail)

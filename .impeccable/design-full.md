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

## Overview

**Creative North Star: "The Transparent Scorecard"**

Aolumi là một bảng điểm minh bạch, không phải tủ kính bán khoá học. Thứ người dùng tìm đến là con số: học viên đạt bao nhiêu phần trăm ở topic nào, bài code Accepted mấy trên mấy test, khoá đang chờ duyệt hay đã bị từ chối và vì sao. Giao diện vì thế sáng, gọn, đặt số liệu và trạng thái lên trước. Màu chỉ mang nghĩa: xanh dương là hành động và đường đi, cam là điểm cần chú ý hoặc cần mua, còn xanh lá, vàng, đỏ luôn mang nghĩa đúng, đang học và yếu.

Cảm giác tổng thể mềm và thân thiện. Góc bo rõ, bóng đổ mềm có ngả màu mực, nền tint nhạt cho từng trạng thái. Học viên mới không thấy bị chấm điểm lạnh lùng. Mật độ thông tin theo kiểu Udemy: header có ô tìm kiếm lớn, card khoá học, trang khoá có cột giá dính. Phần thuộc về developer (code, thời lượng, kết quả chấm) dùng chữ mono.

Khi cần một dải nhấn mạnh (thanh quản lý khoá, hero trang khoá, thanh lưu nổi), hệ thống dùng một dải nền **ink** tối cố định ở cả hai theme. Không dùng gradient hay kính mờ để tạo điểm nhấn.

**Key Characteristics:**
- Số liệu và trạng thái đứng trước, luôn kèm chữ hoặc icon, không bao giờ chỉ có màu.
- Một màu hành động (xanh dương), một màu thúc đẩy (cam), ba màu đánh giá (xanh lá, vàng, đỏ).
- Mềm: card 14px, nút 8px, bóng có offset và ngả màu mực slate.
- Hai theme sáng/tối bằng token. Component không tự viết `dark:`.
- Giao diện tiếng Việt với Be Vietnam Pro. JetBrains Mono chỉ dùng cho code và dữ liệu đo được.

## Colors

Bảng màu tiết chế: neutral slate hơi ngả xanh, một màu chính, một màu nhấn, cộng một bộ màu ngữ nghĩa có đủ biến thể chữ / nền nhạt / viền.

### Primary
- **Xanh Aolumi** (primary): nút chính, link, tab đang chọn, thanh tiến độ, đường chính trong biểu đồ, logo. Ở theme tối đổi sang xanh sáng `#60a5fa` với chữ tối trên nền nút, để vừa làm nền nút vừa làm chữ đều đạt 4.5:1.
- **Xanh đậm khi hover** (primary-hover): chỉ dùng cho trạng thái hover/pressed của nút chính.
- **Xanh sương** (primary-soft): nền nhạt cho mục đang chọn, tin chưa đọc, chip topic, icon bài giảng.

### Secondary
- **Cam lộ trình** (brand-accent): chấm "vừa chấm bài", chấm "chưa lưu", hoạ tiết. Chữ trắng trên nền này chỉ đạt 2,8:1 nên không làm nền nút hay huy hiệu có chữ. Không dùng làm màu chữ.
- **Cam đất** (brand-accent-strong): khi màu cam phải làm chữ hoặc icon trên nền sáng (icon bài code, cảnh báo khoá), và làm nền CTA mua ("Thêm vào giỏ", "Đến giỏ hàng", "Thanh toán"; "Mua ngay" đứng cạnh là nút viền đậm) cùng huy hiệu đếm có chữ trắng (5,2:1). Ở code, nút và huy hiệu đọc biến `--accent` / `--accent-hover`, giữ #c2410c ở cả nền sáng lẫn tối.
- **Cam sữa** (brand-accent-soft): nền chip của nhóm cam.

### Tertiary
- **Tím quiz** (tertiary / tertiary-soft): loại nội dung quiz trong curriculum, verdict Runtime/Compile Error. Chỉ dùng để phân loại, không dùng cho hành động.

### Semantic
- **Đạt** (success / success-soft / success-border): Accepted, đã duyệt, đã hoàn thành, thanh toán thành công, chứng chỉ hợp lệ.
- **Đang chờ** (warning / warning-soft / warning-border): chờ duyệt, Time Limit, còn thiếu mục trong checklist, payout đang xử lý.
- **Lỗi** (danger / danger-soft / danger-border): Wrong Answer, bị từ chối, lỗi upload, nguy cơ bỏ học. `destructive` chỉ dùng cho nút xoá.
- **Thang năng lực** (skill-weak / skill-mid / skill-strong): chỉ dùng làm **màu tô** cho thanh và nút trên sơ đồ kỹ năng (< 40% / 40–70% / ≥ 70%). Nhãn chữ đi kèm dùng danger / warning / success.
- **Sao đánh giá** (rating): tô sao. Con số điểm cạnh sao dùng `warning`.

### Neutral
- **Giấy trắng** (background) và **mực slate** (foreground): nền và chữ chính.
- **Sương slate** (secondary / muted): nền phụ, nền ô nhập, đầu bảng. Ngả nhẹ về hue xanh thương hiệu để nền phụ không thành xám chết.
- **Xanh hover** (ui-accent / ui-accent-foreground, class `bg-accent`): mục đang trỏ trong menu, select, gợi ý tìm kiếm.
- **Chữ phụ** (muted-foreground): mô tả, meta, ngày giờ.
- **Đường kẻ** (border): mọi viền 1px.
- **Ink** (ink / ink-foreground / ink-muted / ink-border): dải nền tối cố định. Ở theme tối, ink tối hơn nền trang một bậc (`#020617`) để dải vẫn tách khỏi trang.

### Category Tones
- **Tông lĩnh vực** (tone-blue / violet / teal / rose, mỗi màu có `-soft`): icon và ô icon của danh mục cấp 1 (`categoryTone()` trong `category-icon.tsx`): Phát triển xanh, Trí tuệ nhân tạo tím, CNTT & Phần mềm xanh ngọc, Thiết kế hồng. Chỉ để nhận ra lĩnh vực, không mang nghĩa trạng thái, nên cố ý tránh xanh lá / vàng / đỏ.
- **Bìa trống** (`cover-placeholder` trong `globals.css`): khoá chưa có ảnh bìa dùng nền `primary-soft` + lưới chấm, icon `text-primary/70`. Không dùng ô xám.

### Named Rules
**The Meaning-First Rule.** Màu ngữ nghĩa chỉ xuất hiện khi trạng thái đó có thật. Không dùng xanh lá để trang trí, không dùng đỏ để gây chú ý.

**The Paired-Signal Rule.** Mọi trạng thái màu đều có chữ hoặc icon đi kèm (✓ Accepted, đồng hồ cát Chờ duyệt). Người mù màu phải đọc được toàn bộ trạng thái.

**The Token-Only Rule.** Component không viết `bg-green-100`, `text-blue-600` hay mã hex. Màu nào chưa có token thì thêm token vào `globals.css`, kèm giá trị sáng và tối.

## Typography

**Display Font:** Be Vietnam Pro (với system-ui)
**Body Font:** Be Vietnam Pro (với system-ui)
**Label/Mono Font:** JetBrains Mono (với ui-monospace)

**Character:** Một họ chữ sans hình học có dấu tiếng Việt chuẩn, đi từ 300 đến 800. Mềm ở cỡ nhỏ, chắc ở cỡ tiêu đề đậm. Chữ mono là giọng của máy chấm: chỉ dùng cho code, thời lượng, số test và mã.

### Hierarchy
- **Display** (800, 3.25rem, 1.1): tiêu đề hero trang chủ và trang khoá. Mỗi màn hình tối đa một tiêu đề cỡ này.
- **Headline** (800, 1.875rem, 1.2): tiêu đề trang và tiêu đề section lớn ("Khám phá khoá học").
- **Title** (700, 1.125rem, 1.35): tiêu đề card, tên chương, tiêu đề panel.
- **Body** (400, 0.875rem, 1.5): chữ UI mặc định. Đoạn văn dài để đọc (mô tả khoá, đề bài) lên 1rem, rộng tối đa 70ch.
- **Label** (500, 0.75rem, 1.4): meta, badge, nhãn trục biểu đồ, chú thích.
- **Code** (JetBrains Mono 400, 0.8125rem): code, thời lượng `3:30`, `8/8 test`, `42 ms`, mã chứng chỉ.

### Named Rules
**The Machine-Voice Rule.** Mono chỉ dùng cho thứ máy sinh ra hoặc đo được. Không dùng mono để trang trí cho có vẻ "tech".

**The Balanced-Heading Rule.** h1–h3 tự cân dòng (`text-wrap: balance`). Tiêu đề không được để một chữ lẻ rơi xuống dòng cuối.

## Layout

Container nội dung rộng tối đa khoảng 1280px, căn giữa, lề hai bên 16px trên mobile. Trang học viên đi theo mobile trước: catalog và card dàn lưới 1 → 2 → 4 cột, carousel kéo ngang có snap. Dashboard giảng viên và admin đi theo desktop trước: sidebar trái cố định cộng vùng nội dung. Trang quản lý khoá có dải ink trên cùng và checklist bên phải. Trang khoá có cột giá dính bên phải trên desktop.

Nhịp khoảng cách theo bậc 4px. Trong một nhóm dùng 8–16px, giữa các khối 24–32px, giữa các section trang 64px. Khoảng trống phía trên tiêu đề luôn lớn hơn phía dưới. Section xen kẽ nền trắng và nền `muted` để chia nhịp thay vì kẻ đường.

## Elevation & Depth

Kết hợp hai cách: viền 1px `border` là lớp tách chính, bóng là lớp phụ và mềm. Bóng luôn có offset dọc và độ nhoè lớn, ngả màu mực slate (`rgb(15 23 42 / …)`), không dùng đen thuần, không phát sáng. Ở theme tối, việc tách lớp dựa vào bề mặt `card` sáng hơn nền và viền. Bóng gần như không thấy, và điều đó là cố ý.

### Shadow Vocabulary
- **Nghỉ** (`shadow-sm`: `0 1px 3px rgb(15 23 42 / .06), 0 1px 2px -1px rgb(15 23 42 / .04)`): card ở trạng thái thường.
- **Nâng** (`shadow-md`: `0 6px 16px -4px rgb(15 23 42 / .10), 0 2px 4px -2px rgb(15 23 42 / .05)`): card khoá học khi hover, kèm nhích lên 2px.
- **Nổi** (`shadow-lg`: `0 14px 32px -8px rgb(15 23 42 / .14), 0 4px 8px -4px rgb(15 23 42 / .06)`): popover, dropdown, card minh hoạ trên hero.
- **Nút đặc** (`shadow-brand`, `shadow-buy`): nút primary / accent có bóng ngả đúng màu nút cộng vệt sáng 1px ở mép trên, hover sâu hơn (`shadow-brand-hover`), bấm thì mất bóng. Theme tối thay bằng bóng tối trung tính.
- **Lơ lửng** (`shadow-xl`: `0 24px 48px -12px rgb(15 23 42 / .22), 0 8px 16px -8px rgb(15 23 42 / .08)`): thanh lưu nổi, dialog.

### Named Rules
**The Lift-On-Intent Rule.** Bề mặt phẳng khi nghỉ. Bóng đậm hơn chỉ xuất hiện khi người dùng trỏ vào hoặc khi lớp đó thật sự nằm trên lớp khác (popover, dialog, thanh lưu).

## Shapes

Góc bo mềm, đọc như đồ vật thân thiện, không tròn như đồ chơi. Thang bo dựa trên `--radius: 10px`:
- **6px** (`rounded-sm`): chip nhỏ trong bảng, ô heatmap.
- **8px** (`rounded-md`): nút, ô nhập, select, mục menu.
- **10px** (`rounded-lg`): ô trong form lớn, khung code, alert.
- **14px** (`rounded-xl`): card, panel, thanh lưu.
- **18px** (`rounded-2xl`): khối lớn (card minh hoạ hero, khối kêu gọi dạy học).
- **Tròn** (`rounded-full`): badge trạng thái, avatar, chấm thông báo, bước số.

Ảnh bìa khoá học luôn có tỉ lệ 16:9 và bị cắt theo góc card.

## Components

### Buttons
Chắc tay nhưng mềm: cao 36px, bo 8px, chữ semibold 14px. Khi bấm, nút nhích xuống 1px.
- **Shape:** bo 8px (`rounded-md`). Cỡ `lg` cao 44px cho CTA chính trên hero và trang khoá.
- **Primary:** nền xanh Aolumi, chữ trắng, bóng `shadow-brand`. Hover sang xanh đậm và bóng sâu hơn.
- **Accent:** nền cam, chữ trắng đậm, bóng `shadow-buy`. Chỉ dùng cho hành động mua, mỗi màn tối đa một nút.
- **Outline:** nền trắng, viền, bóng `shadow-xs`. Hover chuyển nền `primary-soft`, chữ `primary`, viền `primary/30`.
- **Secondary / Ghost:** nền slate nhạt hoặc trong suốt. Hover dùng nền `secondary`.
- **Destructive:** nền đỏ 10% với chữ `danger`, không dùng nền đỏ đặc.
- **Focus:** viền `ring` cộng quầng 3px `ring/50`.

### Chips / Badges
- **Style:** tròn, nền `*-soft`, chữ màu gốc của tông, 12px semibold, padding 2px × 10px.
- **Variants của `<Badge>`:** `info`, `success`, `warning`, `danger`, `accent`, `tertiary`: nền `*-soft`, viền 1px cùng tông, chữ màu gốc. Dùng variant thay vì tự viết class màu.
- **State:** Nháp (`secondary`), Chờ duyệt (`warning`), Đã duyệt / Đang bán (`success`), Bị từ chối (`danger`), Đã ẩn (`secondary`, chữ slate đậm).
- **Alert:** mặc định là thông tin (nền `primary-soft`, icon `primary`); thêm `warning`, `success`, `destructive` (nền `danger-soft`).

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** `card` (trắng ở theme sáng, slate-800 ở theme tối).
- **Shadow Strategy:** nghỉ ở `shadow-sm`. Card bấm được dùng utility `card-interactive` (`globals.css`): hover **và** focus bàn phím cùng nhấc 2px, bóng lên `shadow-md`, viền đậm lên thành `foreground` 16% (trung tính), nền chuyển `--card-hover` (sáng hơn một bậc ở theme tối, nơi bóng gần như không thấy). Focus có thêm quầng ring 3px.
- **Border:** 1px `border`. Không bao giờ đổi viền sang xanh khi hover.
- **Một tín hiệu xanh:** khi hover, chỉ mũi tên → (kèm chữ CTA nếu có) phản hồi bằng màu xanh và nhích sang phải. Tiêu đề giữ màu chữ thường.
- **`card-interactive` có `position: relative`:** phần tử absolute bên trong (span `sr-only`, lớp `::after` của link kéo giãn) nằm trong thẻ, không thoát khung cuộn ngang.
- **Carousel:** khung cuộn ngang (`overflow-x-auto`) cắt cả chiều dọc, nên phải chừa `pt-3 pb-5` + `px-3` rồi bù bằng margin âm, để card nhấc lên và bóng không bị che.
- **Dữ liệu trống:** ẩn mục meta bằng 0. Khoá chưa có đánh giá hiện chữ "Chưa có đánh giá" (không dùng chip "Khoá mới"). Ảnh bìa trống luôn qua `CourseThumb` (nền `cover-placeholder` + icon sách), không ô xám.
- **Internal Padding:** 16px cho card khoá học, 20–24px cho panel dashboard.

### Hệ thẻ khoá học
Mỗi ngữ cảnh một loại, không tự vẽ thẻ mới (`it-course-platform/src/components/shared/`):
- **`CourseThumb`:** ảnh 16:9 dùng chung, cỡ `xs` 64 / `sm` 112 / `md` 160 hoặc rộng hết khung.
- **`CatalogCourseCard`** (mọi thẻ khoá dọc): ảnh, tên, mô tả 2 dòng, giảng viên, một hàng canh trái đọc liền `trình độ · sao · số học viên` (chưa có sao thì bỏ mục sao, không ghi "Chưa có đánh giá"; không đẩy mục nào sang mép phải), giá 18px + nút. Không ghi thời lượng, số quiz; không đặt nhãn lên ảnh. Nút (`CourseAction`): có phí "Thêm vào giỏ" rồi mở hộp thoại "Thường được học cùng", miễn phí "Ghi danh ngay", đã có thì "Đến giỏ hàng" / "Vào học"; chủ khoá và tài khoản nghiệp vụ không thấy nút. Dưới `sm` ảnh nhỏ cạnh tên, phần còn lại rộng hết thẻ. `wide`: ảnh bên trái, cho mục chỉ có 1–2 khoá. `hideInstructor` khi cả lưới cùng một giảng viên.
- **`CourseListRow`** (danh sách có cột lọc ở `/courses`): ảnh lớn trái, phụ đề 2 dòng, dữ kiện đầy đủ, giá bên phải. Rê chuột hoặc focus mở khung xem nhanh (`CourseQuickLook`): "Bạn sẽ học được" + giá + nút mua. Khung nằm bên phải (thiếu chỗ thì đè cột giá, không che cột bộ lọc), có mũi nhọn chỉ vào thẻ; viền khung và viền thẻ đang mở cùng đậm `foreground` 35%. Màn cảm ứng bấm là vào trang khoá.
- **`EnrollmentCard`** ("Học tập của tôi", "Tiếp tục học"): hàng tiến độ 2 cột từ `lg`. `%` mono · `Bài 5/12` · lần học cuối, bài tiếp theo; xong thì chip `success` "Đã hoàn thành" + link chứng chỉ. Cả thẻ dẫn vào trang học qua `::after` của link tiêu đề.
- **Hàng khoá học** (giỏ, đơn hàng, hồ sơ, khoá của giảng viên, admin, tìm kiếm): `CourseThumb` + tên + dòng phụ + khe phải. Hàng có nhiều thao tác: tiêu đề là link gạch chân khi hover. Hàng chỉ một đích: cả hàng là link, hover đổi nền `muted`.
- **Chứng chỉ:** mặt chứng chỉ thật (`CertificateImage`) làm ảnh, ngày cấp, mã số mono, chip "Hợp lệ" / "Đã thu hồi" có icon. Tên khoá dẫn tới `/verify`.
- **Ô danh mục / chủ đề:** icon tông lĩnh vực (`categoryTone`) hoặc dấu `#` cho chủ đề, tên, mũi tên →; ô danh mục có thêm tên các danh mục con. Mục chưa có khoá không hiện. Dưới `sm` ô chủ đề thành một hàng chip trượt ngang.
- **Khu danh mục và tìm kiếm khoá (`CatalogListing`):** đầu trang nền tông lĩnh vực → khoá để bắt đầu → ô danh mục / chủ đề → danh sách kèm cột lọc. Nửa phải đầu trang là cầu thang trình độ (`LevelSteps`), bấm bậc nào thì lọc theo bậc đó, bậc đang chọn nền `primary`. Cột lọc không có mục "Tất cả": trình độ là ô tích chọn được nhiều, giá và ngôn ngữ là cặp nút bấm lại để bỏ; nhóm không thu hẹp được gì thì ẩn, lựa chọn không còn khoá thì khoá lại, chỉ một nút "Xoá bộ lọc". Đổi lọc thì lựa chọn hiện ngay, danh sách cũ mờ đi chứ không về skeleton. Mục từ 4 khoá trở xuống bỏ hàng khoá để bắt đầu và thêm hàng khoá gần đó ở cuối trang.
- **Số đếm khoá:** tổng số chỉ nói một lần ở đầu trang. Ngoài ra chỉ bậc trình độ có số, và một dòng "Tìm thấy …" khi đang lọc. Không gắn số vào tiêu đề danh sách, ô, chip, menu hay cột lọc.
- **Thanh danh mục con (`CatalogSubnav`):** mục không vừa bề ngang nằm trong menu "Thêm", không dùng mũi tên trượt.
- **Bài viết không dùng thẻ:** danh sách bài là luồng hoặc `PostRow`.

### Inputs / Fields
- **Style:** viền 1px `input`, nền `muted` có bóng trong rất nhẹ, bo 8px, cao 36px (select cũng 36px). Hover viền đậm lên một bậc. Ô tìm kiếm ở header bo tròn hẳn.
- **Focus:** nền chuyển trắng, viền đổi sang `ring` cộng quầng 3px `ring/50`. Con trỏ nhập liệu màu primary. Select đang mở giữ trạng thái này.
- **Menu / Select / Dialog:** mục đang trỏ nền `ui-accent` chữ xanh đậm. Popup dùng `shadow-lg`. Lớp phủ dialog là `ink/45`, không blur; hộp thoại `shadow-xl`, tiêu đề 18px đậm.
- **Error / Disabled:** viền `destructive` và quầng đỏ 20%. Disabled giảm opacity 50%.

### Navigation
- **Header học viên:** nền trắng, logo bên trái, rồi nhóm xem nội dung "Khám phá" và "Blog", ô tìm kiếm lớn ở giữa, bên phải là Dạy học / theme / giỏ hàng / tài khoản. Trên mobile, ô tìm kiếm thu lại thành icon.
- **Sidebar giảng viên:** mục 14px, mục đang chọn nền `primary-soft` chữ `primary`.
- **Dải ink quản lý khoá:** cao 60px, nền ink, chữ `ink-foreground`, nút viền `ink-border`, hover `ink-hover`.
- **Khung học (trang learn):** header ink (`bg-ink`) cao 56px, nối với dải tiến độ ink ở đầu mục lục thành hình chữ L. Sếp chọn bản ink này sau khi xem 3 bản preview (header trắng bị chê nhạt). Khi mục lục đang hiện, header chia 2 cột thẳng với layout: nhóm trái (nút mục lục, logo) rộng bằng mục lục, viền phải nối liền viền mục lục; tên khoá thẳng hàng với tên bài. Bên phải header: chip tiến độ (chỉ khi mục lục không trên màn), link "Học tập của tôi", và "Bài tiếp" trên trang quiz/code. Mọi mục bấm được trên header cao 44px, chữ `ink-foreground`, hover `ink-hover`, viền `ink-border`. Nội dung các tab (Tổng quan, Ghi chú, Hỏi đáp) đặt thẳng trên nền trang, không đóng khung card. Sếp đã thử khung card + nền canvas và thấy xấu. Mục lục bên trái rộng 352px (lg) / 384px (xl). Thu gọn/mở mục lục có trượt 300ms ease-out (`cubic-bezier(0.16,1,0.3,1)`): cột co giãn bề rộng, nội dung bên trong trượt bằng translate, nhóm trái của header co cùng nhịp. Có tôn trọng reduced-motion, và cột chuyển `inert` khi thu gọn. Đầu mục lục là dải tiến độ nền ink, có số % lớn màu primary và thanh tiến độ rãnh `ink-hover`. Mở một chương thì chương hiện ngay (không giãn chiều cao), rồi khung mục lục cuộn mượt để tiêu đề chương lên sát mép trên, giống Udemy, nên mọi bài của chương đều lọt khung nhìn. Chương cuối thì cuộn hết cỡ. Icon loại bài trong mục lục tô màu theo loại: bài giảng primary, quiz tertiary, bài code cam đất. Dưới video là dải bài học: tên bài, dòng "Phần · Bài · thời lượng" kèm chip trạng thái ("Xem đủ 90% để hoàn thành" / "✓ Đã hoàn thành"), bên phải chỉ có nút "Bài tiếp" (không có "Bài trước", quay lại thì dùng mục lục). Thanh tab gạch chân dính dưới header. Trang quiz và bài code đặt nút "Bài tiếp" trên header. Hết video thì hiện lớp phủ ink "Bài tiếp", chỉ chuyển khi người học bấm. Bấm chuột rồi nhấn phím không vẽ viền focus (`usePointerFocus`); Tab thì viền hiện lại.
- **Khung quản trị (admin / moderator):** header trắng 56px (logo, chip ink "Quản trị"/"Kiểm duyệt", menu tài khoản). Sidebar trái 256px chia nhóm (Hàng đợi duyệt · Vận hành · Hệ thống), mục đang chọn nền `primary-soft` chữ `primary`, số việc đang chờ hiện bằng chip `warning-soft`. Trên mobile sidebar thành ngăn trượt. Nội dung đặt trên nền `muted`, rộng tối đa 1152px. Hàng đợi là card có tab gạch chân kèm số lượng, mỗi dòng là một link, chip "Chờ x ngày" chuyển sang tông cảnh báo khi chờ ≥ 3 ngày. Trang chi tiết có header của bài nộp, cột trái là nội dung, cột phải là "Quyết định" dính gồm giá, ghi chú, **Kiểm tra tự động** (✓/⚠ kèm chữ) và nút Duyệt/Từ chối. Hộp từ chối có lý do soạn sẵn dạng bật/tắt. Sau khi ra quyết định có nút "Sang mục chờ tiếp theo".
- **Đơn hàng & hoàn tiền (admin):** một trang hai tab gạch chân "Yêu cầu hoàn tiền" / "Tất cả đơn". Tab yêu cầu lọc bằng nút Chờ duyệt / Đã duyệt / Bị từ chối, cũ nhất lên trước, cột "Đã học" tô `warning` khi ≥ 50% hoặc đã có chứng chỉ (chỉ cảnh báo, không chặn). Tab tất cả đơn tìm bằng Enter theo mã `#XXXXXXXX` (8 ký tự cuối id), email hoặc tên. Chi tiết đơn: cột trái từng khoá (giá, giảng viên nhận, trạng thái chi trả, % học, khối yêu cầu nền `muted`, nút Duyệt và hoàn tiền / Từ chối / Hoàn tiền khoá này / Thử lại); cột phải Học viên, Thanh toán, Lịch sử hoàn tiền, Nhật ký. Mọi thao tác tiền đều qua hộp xác nhận nêu số tiền và hậu quả (mất quyền học, thu hồi chứng chỉ, khấu trừ giảng viên ở kỳ nào). Đã hoàn hiện chip `success-soft` có icon xoay ngược và số tiền; trạng thái lần hoàn là badge Thành công / Chờ Stripe / Thất bại. Phân trang danh sách admin dùng `ClientPagination` căn phải.
- **Ngày giờ:** luôn định dạng qua `it-course-platform/src/lib/date.ts` (date-fns, cố định giờ Việt Nam): `dd/MM/yyyy`, `HH:mm dd/MM/yyyy`, tương đối bằng `timeAgo`. Không gọi `toLocaleDateString` / `Intl.DateTimeFormat` trực tiếp.
- **Khu soạn khoá (instructor manage):** tiêu đề trang cách nội dung 32px, các card cách nhau 20px. Mỗi nhóm là một card có tiêu đề (kể cả card đầu); card chỉ có nội dung vẫn có padding 24px ở mép trên. Form có nút gửi đặt ở chân card (nền `muted`, viền trên, nút căn phải). Bảng nằm trong card, bảng rỗng hiện trạng thái trống có icon. Trong khung chương trình, nhãn "Bài giảng 3" / "Phần 2" nằm trên tên để tên mọi dòng thẳng một cột; nút thao tác của dòng rộng cố định 120px.
- **Tab:** gạch chân 2px màu `primary` dưới tab đang chọn, chữ tab chọn đậm và giữ màu chữ thường. Kiểu pill: tab chọn nền trắng chữ `primary`.

### Skill Bar (signature)
Thanh năng lực là chữ ký của hệ thống. Bên trái là tên topic, bên phải là `35% · Yếu`. Bên dưới là thanh cao 8px bo tròn, nền `secondary`, phần đã đạt tô bằng `skill-weak` / `skill-mid` / `skill-strong`. Lý do gợi ý đặt ngay dưới thanh, trong một khối nền `muted`, mở đầu bằng "Gợi ý vì bạn đạt …".

### Verdict Line (signature)
Kết quả chấm code luôn có dạng icon + tên verdict + số test + thời gian chạy, ví dụ `✓ Accepted · 5/5 test · 42 ms`. Phần số viết bằng mono. Accepted dùng `success`, Wrong Answer dùng `danger`, Time Limit dùng `warning`, Runtime/Compile Error dùng `tertiary`, đang chấm dùng `muted-foreground`.

## Guest Home (trang chủ khách)

- **Mạch:** màn đầu xanh cao đúng một màn hình (H1 "Chia sẻ / và học tập / khoá học IT" + lớp học 3D trên laptop) → "Khoá học được gợi ý đúng vào chỗ bạn còn thiếu" (3 thanh năng lực tràn mép, thanh yếu nhất kèm khoá gợi ý thật) → "Mở ra không chỉ có video" (5 cột màu cao thấp: video, giáo trình, bài kiểm tra, bài code, chứng chỉ) → bài code softmax bấm thử được (3 cách viết dòng 3, 8 test) → "Chọn trong N khoá" (tiêu đề và nút lọc một hàng, một dải bìa trượt ngang trong lề thường, luôn trọn 1–5 bìa theo bề rộng, không tràn ra mép màn; mũi tên luôn hiện và mờ khi hết khoá bên đó; cao khoảng nửa màn) → mở khoá học (Lumi cầm loa) → hỏi đáp (`details`) → dải xanh đăng ký. Màn đầu không nhắc tới khoá nào trong catalog. Nội dung tràn bề ngang với lề `--guest-gutter`, không theo `max-w-screen-xl`; header của trang này dùng cùng lề.
- **Mascot Lumi:** chữ "a" của logo được thổi khối: bát tròn + đuôi bong bóng + thanh dọc, chuyển sắc xanh Aolumi có vệt bóng. Lỗ chữ "a" phát sáng làm mặt ("lumi" là ánh sáng), mắt to có tròng xanh và đốm sáng, lông mày, má hồng. Tay 2 khúc (vai, khuỷu, bàn tay tròn), chân ngắn đặt đối xứng dưới bát. Đứng yên vẫn đọc ra chữ "a". Màu cố định như một hình minh hoạ, không đổi theo theme. Sếp chốt hướng "có khối" sau khi chê bản logo gắn mặt; học phong cách Gendemy nhưng không bắt chước nhân vật của nền tảng khác.
- **Rive:** minh hoạ động nằm trong `it-course-platform/public/rive/celebrate.riv` (artboard `Graduate` và `Confetti`, xem Chúc mừng hoàn thành khoá) và `it-course-platform/public/rive/lumi.riv` (artboard `Coder`, `Examiner`, xem Lumi phản ứng kết quả; `Lost`, `Guard`, `Fixer`, xem Trang lỗi), `it-course-platform/public/rive/auth.riv` (artboard `Library`, xem Đăng nhập / đăng ký) `it-course-platform/public/rive/checkout.riv` (artboard `Stamp`, xem Thanh toán thành công) `it-course-platform/public/rive/onboarding.riv` (artboard `Trail`, `TrailWide`, xem Onboarding) `it-course-platform/public/rive/teach.riv` (artboard `Studio`, `Action`, xem Trang dạy học) và `it-course-platform/public/rive/empty.riv` (artboard `Window`, `Frame`, `Peak`, `Cart`, `Search`, `Mailbox`, xem Trang trống). Nguồn là `it-course-platform/rive/*.mjs`, build bằng `node rive/build.mjs` qua rive-mcp-server. Không xuất từ Rive Editor gói Free vì file kèm màn splash che hình 1–2s. Runtime `@rive-app/react-canvas-lite`, wasm tự host (postinstall copy vào `it-course-platform/public/rive/`). Runtime canvas không vẽ feather, nên vùng mờ dùng chuyển sắc trong suốt.
- **Lớp học 3D (`classroom-scene.ts`, three.js):** laptop trắng trên nền `poster-blue`, sáu Lumi, mỗi Lumi một màu và một phụ kiện ứng với một lĩnh vực (Web, Dữ liệu, AI, Di động, Game, Thiết kế). Một Lumi đứng dạy trước màn hình, năm Lumi ngồi trên phím. Bấm Lumi hoặc phím trắng thì Lumi đó nhảy lên dạy, người cũ về chỗ; tự đổi mỗi 4,6 giây cho tới khi người xem tự chọn. Bàn phím dùng nhóm nút chỉ hiện khi có focus. Không có nút tạm dừng. three.js chỉ tải ở trang này, sau khi trang đã hiện; ra khỏi màn hình thì ngừng vẽ; giảm chuyển động thì đứng yên nhưng vẫn bấm đổi được; máy không có WebGL thì hiện `public/images/guest-classroom.webp`. Sửa cảnh thì chụp lại ảnh này.
- **Màu mảng lớn (`poster-*`):** blue, deep, ink mang chữ trắng; orange, peach, mist mang chữ `poster-ink`. Cố định ở cả hai theme, chỉ dùng cho trang chủ khách. Lớp `.on-blue` đảo token trong vùng nền xanh (nút đặc thành trắng); header cũng đảo theo khi còn nằm trên `[data-hero]`, đang gõ tìm kiếm thì về màu thường.
- **Chuyển động:** mỗi mục một kiểu bám nội dung, chạy một lần khi cuộn tới (`<Arrive>` + class `arrive-*` ở `globals.css`), không dùng chung một kiểu mờ dần cho cả trang. Màn đầu: laptop xoay theo vị trí cuộn. Thanh năng lực trượt ra từ mép trái, số phần trăm đếm theo, rồi mới hiện khoá gợi ý. Năm cột màu mọc lên lần lượt, hình bật ra sau. Bài code gõ từng dòng, 8 ô test hiện ra rồi tự nộp bài đầu tiên (người xem đã bấm thì thôi). Dải khoá học chạy vào từ phải, đổi bộ lọc thì chạy lại. Lumi cầm loa (`megaphone-scene.ts`, cùng `createStage` và `lumiFactory` ở `lumi-3d.ts` với lớp học) lao vào rồi lặp mỗi 5 giây: ngả ra hít hơi, hô ba nhịp có sóng âm bay khỏi loa, vẫy tay; bấm thì hô ngay. Ảnh `guest-megaphone.webp` trùng khung với cảnh 3D, dùng khi chờ tải, máy giảm chuyển động hoặc không có WebGL. Rê chuột vào khoá: bìa phóng nhẹ trong khung và nút mũi tên tròn trượt lên ở góc, không gạch chân tên khoá. Tiêu đề trồi lên từng chữ. Khối nằm dưới màn hình lúc mount mới chờ; giảm chuyển động thì tất cả đứng yên. Chữ tiêu đề dùng Be Vietnam Pro 900, chỉ tải ở trang này. Các trang khác dùng `motion` thì bọc `MotionProvider` (`reducedMotion="user"`). Rive tự dừng vẽ khi ra khỏi màn hình.
- **Chúc mừng hoàn thành khoá (`CertificateDialog`):** học xong bài cuối thì phủ toàn màn hình một lớp ink 95% (không làm mờ phía sau; sếp chọn kiểu "tối nền" thay cho hộp thoại sau khi so với Gendemy). Nội dung đặt thẳng trên nền, không đóng khung, nhưng vẫn là dialog: giữ focus bên trong, Esc để đóng, nút X ở góc màn hình. Bước 1: pháo giấy `Confetti` phủ kín màn hình (Fit.Cover) phía sau, ở giữa là Lumi `Graduate` (nền trong suốt, quầng sáng + quạt tia vàng sau lưng, đội mũ tốt nghiệp, cầm cuộn bằng), tiêu đề trắng, tên khoá một dòng riêng, nút "Xem chứng chỉ" (focus sẵn). Bước 2: ảnh chứng chỉ trên nền tối, nút viền kiểu nền ink + nút Tải PDF; ảnh được tải trước từ bước 1 để không hiện ô chờ. `burst` chạy một lần (nhảy mừng, tia sáng bung, pháo bắn chéo từ 2 góc dưới) rồi sang `loop` (vẫy tay, giấy rơi kiểu mưa: cột và pha ngẫu nhiên độc lập, không xếp chéo). Mở 300ms, đóng 150ms. Giảm chuyển động thì chỉ dựng khung đầu của `loop`. Cả 2 bước vừa một màn hình laptop 674px.
- **Lumi phản ứng kết quả (`lumi-moment.tsx`):** mỗi màn Lumi một vai riêng (trang phục, đạo cụ, cử chỉ), không lặp vai đã có. Lumi nhỏ, `aria-hidden`, đứng cạnh kết quả; số liệu vẫn do HTML hiện. State machine có input `mood`: -1 chưa có gì, n chạy phản ứng một lần rồi đứng ở tư thế cuối, 10+n vào thẳng tư thế cuối. Tư thế cuối chỉ thở và chớp mắt, không lặp cử chỉ. Giảm chuyển động thì vào thẳng tư thế cuối rồi dừng vẽ. Tải bằng `next/dynamic`.
  - `Coder`, kết quả chấm code: tai nghe có mic, cạnh cửa sổ terminal. Lumi nằm bên phải khối "Đang chấm…" / tóm tắt bài nộp, chỉ hiện khi khung kết quả rộng từ `@lg`. Đang chấm thì 3 ô test sáng lần lượt, Lumi gõ nhịp chờ. Accepted thì terminal hiện ✓, Lumi nhảy giơ 2 tay. Chưa đạt thì terminal hiện ✗, một con bọ bò ra, Lumi gãi đầu. Chỉ phản ứng khi kết quả vừa chấm xong; mở bài nộp cũ thì đứng sẵn ở tư thế cuối. Lỗi của hệ thống chấm thì không hiện Lumi.
  - `Examiner`, kết quả bài đánh giá kỹ năng: kính tròn, bảng kẹp. Lumi đứng trên đỉnh một ngọn núi cao theo % năng lực, đặt ở đầu khối kết quả. Cảnh có mây nhạt trôi, dải đất, thông và đá dưới chân núi, đường mòn zigzag trên sườn; không có vạch chia. Sếp chê thước đo dọc giống nhiệt kế và chọn núi thay cho bậc thang. Input `level` 0–100 điều khiển chiều cao núi. Input `peak` cho mức Vững (level ≥ 70): 0 là chưa tới; 1 là núi vừa trồi qua 70%, khi đó tuyết phủ dần và cờ chữ "a" của Aolumi rơi xuống cắm cạnh Lumi; 2 là đã ở Vững từ trước, cờ cắm sẵn. Tụt khỏi Vững thì tuyết và cờ mờ đi. Trang tween level 1s cùng lúc với đoạn đầu của phản ứng. Lần đầu: núi trồi từ mặt đất, kính loé, giơ bảng kẹp. Tăng: núi trồi lên, Lumi nhún giữ thăng bằng rồi giật nắm tay, sao bung. Giảm: núi lún xuống, vài viên đá lăn xuống sườn, Lumi tròn mắt chúi chao đảo, rồi nhíu mày gồng tay "cố lên". Không đổi: kính loé, gật đầu. Blend 1D của Rive trộn từ giá trị khung trước nên lệch phi tuyến; vì vậy có một lớp đặt núi về 0% mỗi khung trước lớp blend.
- **Trang lỗi (404 / 403 / 500, `ErrorScreen`):** một trục căn giữa, không card, không bảng chi tiết: cảnh Lumi nền trong suốt khung 18:11 (rộng tối đa 380px) ở trên, dưới là tiêu đề 24px đậm, một câu nói vì sao và làm gì tiếp, hàng nút căn giữa (nút đặc trước; dưới `sm` rộng hết và xếp dọc). Chỉ 404 có dòng mã "404" nhỏ mờ trên tiêu đề. Dòng chân nhỏ dưới nút: 403 ghi "Bạn đang đăng nhập bằng …" (email là một khối, không bẻ sau `@`) và link "Đổi tài khoản" dòng riêng; 500 ghi mã lỗi (digest) bằng mono kèm nút sao chép, chỉ khi có mã. Lời 500 trung tính, không đổ lỗi cho ai: "Trang này tạm thời chưa tải được. Bạn thử tải lại, hoặc quay lại sau ít phút." 404 và 500 của trang học viên nằm trong header/footer của site; 500 cấp root và 403 cho người không phải nhân sự đứng riêng, có logo căn giữa ở trên. Sếp chọn bố cục này trong 3 phương án (căn giữa / sân khấu ink / số lớn làm nền), sau khi chê bản hai cột có dải "Mã lỗi / Đường dẫn". Lumi diễn một lần (`mood` 0) rồi đứng ở tư thế cuối, chỉ cảnh vật còn chuyển động nhẹ; giảm chuyển động thì vào thẳng tư thế cuối.
  - `Lost`, 404: cầm bản đồ lộn ngược cạnh cột biển chỉ đường, nhìn biển rồi nhìn bản đồ, xoay bản đồ lại, nhún vai, dấu "?" cam nổi trên đầu.
  - `Guard`, 403: mũ bảo vệ có huy hiệu chữ "a", cạnh thanh barie sọc cam có đèn nhấp nháy và biển ổ khoá. Barie hạ xuống, Lumi giơ tay ra hiệu dừng và lắc đầu, rồi chỉ sang trái về phía nút. Người không phải nhân sự có nút về trang chủ; moderator vào trang chỉ admin thì có nút về hàng đợi duyệt khoá. Cả hai có "Đổi tài khoản" vì tài khoản quản trị được cấp riêng.
  - `Fixer`, 500: mũ bảo hộ vàng, cờ lê, cạnh tủ máy chủ bung cửa, lộ dây, đèn đỏ nháy, khói bốc. Lumi giật mình, quay sang vặn cờ lê (toé lửa), rồi giơ cờ lê quyết tâm. Không có cử chỉ "đã sửa xong" vì lỗi chưa được xử lý. `it-course-platform/src/app/error.tsx` (không header), `it-course-platform/src/app/(student)/error.tsx` (giữ header/footer) và `global-error.tsx` (tự nạp CSS, font, theme) dùng chung `ServerErrorContent`.
- **Trang trống (`EmptyArt`, `it-course-platform/public/rive/empty.riv`):** cảnh Lumi thay cho icon tròn ở trạng thái trống của học viên. Chữ và nút vẫn là HTML như cũ. Ô giữ tỉ lệ 90:41, rộng tối đa 300px, `aria-hidden`, tải bằng `next/dynamic` nên trang không xô lệch. Artboard 360×164 (cảnh dựng chung khung 360×220 với trang lỗi rồi dời lên 44 và cắt bớt để Lumi to hơn). Lumi diễn một lần (`mood` 0) rồi đứng ở tư thế cuối, chỉ thở và chớp mắt; giảm chuyển động thì vào thẳng tư thế cuối. Cảnh phải bám đúng việc người dùng vừa làm trên trang. Mắt nhìn trước rồi đầu mới quay theo, có lấy đà trước động tác lớn, đạo cụ phải chạm và phản hồi. Sếp đã bỏ bản đầu (thẻ học viên, khởi động cạnh đồng hồ bấm giờ, ống nhòm trên thùng gỗ) vì lạc ngữ cảnh, hành vi vô nghĩa và chuyển động cứng. Nét đạo cụ dùng slate trung tính `#64748b` để rõ trên cả nền sáng lẫn tối. Không đặt Lumi ở ô "Chọn một cuộc trò chuyện" vì ô này hiện mỗi lần vào /messages, cũng không đặt ở "Chưa có khoá học nào" trong danh mục.
  - `Window`, Học tập của tôi chưa ghi danh: cửa sổ trình duyệt thu nhỏ mô phỏng chính trang này (3 chấm đèn, ô địa chỉ, tab "Đang học" gạch chân xanh, 3 dòng khoá có ảnh 16:9 nét đứt và thanh tiến độ rỗng). Lumi gõ nhẹ 2 lần vào khung (khung rung), thanh tải chạy trên ô địa chỉ, 3 dòng lấp lánh như đang tải rồi vẫn trống, Lumi tròn miệng "o", rồi cười. Cuối cùng huy hiệu `+` xanh nảy ra ở góc phải trên (gợi ý thêm khoá đầu tiên). Sếp bỏ bản tủ gỗ nâu vì nặng nề, chọn kiểu giao diện thu nhỏ này qua 2 phương án tĩnh.
  - `Frame`, chưa có chứng chỉ: khung bằng gỗ treo tường, bên trong là bóng mờ của chứng chỉ (viền đứt, dòng chữ, con dấu). Lumi cầm khăn xanh lau kính (bụi biến mất), vệt sáng lướt qua kính, sao loé ở góc, Lumi lùi lại ngắm rồi nhảy mừng.
  - `Peak`, hồ sơ năng lực chưa làm bài đánh giá nào: nối với `Examiner` (núi cao theo %). Ở đây núi chỉ là đường viền nét đứt có đường đồng mức mờ, đỉnh có huy hiệu "?". Lumi ngước nhìn đỉnh, lấy đà rồi cắm lá cờ cam ở chân núi, một chuỗi chấm cam hiện dần từ lá cờ lên tới "?", Lumi nhìn theo rồi cười. Lumi ở cảnh này nhỏ hơn các cảnh khác (tỉ lệ 0.48 thay vì 0.56) để núi đủ lớn trong khung. Hoạ tiết: mây xanh nhạt trôi, cặp chim vỗ cánh bay qua lại, hai cây thông dưới chân núi, đốm sáng lấp lánh cạnh "?". Ô này nằm ngang cạnh đoạn giới thiệu bài đánh giá (dọc trên mobile).
  - `Cart`, giỏ hàng trống: đẩy xe đẩy trống có thẻ chữ "a" cam vào cảnh, bánh xe quay, xe khựng lại, Lumi ngó vào lòng xe rồi nhún vai, cuối cùng đặt tay lại lên tay đẩy.
  - `Search`, không tìm thấy (tìm khoá, lọc khoá, tìm blog): ô tìm kiếm bo tròn giống thanh tìm của site, đặt ngang ngực Lumi để nút ✕ không bị thân che. Chữ gõ hiện dần, kính lúp nảy khi "Enter", 3 dòng kết quả nét đứt rơi xuống rồi mờ hết. Lumi nghiêng đầu "hmm", rồi với tay bấm ✕ xoá chữ (gợi ý thử từ khoá khác hoặc bỏ lọc). Ngay sau đó 3 chip gợi ý từ khoá (dấu `#` + vạch chữ, xanh / cam / tím) nảy lên phía trên ô và bồng bềnh, kèm đốm sáng. Tư thế cuối: ô trống có con trỏ nhấp nháy.
  - `Mailbox`, chưa có cuộc trò chuyện nào: với tay mở nắp hộp thư xanh (cờ đỏ đang hạ), nghiêng người ngó vào lòng hộp trống, miệng "o", rồi tựa tay lên nóc hộp gõ nhịp chờ. Nắp để mở.
- **Đăng nhập / đăng ký (`AuthShell`, mọi màn trong `(auth)`):** chia đôi trên desktop: nửa trái là dải ink dính khi cuộn, có logo trắng và cảnh `Library` (Fit.Contain, canh đáy); nửa phải là form trên nền trang, không card, tiêu đề 24px canh trái; trên tiêu đề có nút ghost "← Về trang chủ" (chỉ logo thì người dùng không nhận ra là lối về). Mobile: dải ink cao 240–288px ở trên (Fit.Cover canh đáy), form bên dưới. Không đặt câu khẩu hiệu đè lên cảnh (sếp thấy không hợp). Cảnh là thư viện buổi tối ("học buổi tối"): kệ gỗ, cửa sổ có trăng và sao, đèn thả trần xanh chiếu vùng sáng ấm, chậu cây. Lumi cầm laptop mở (thấy mặt sau nắp bạc có logo "a" phát sáng, ánh màn hình hắt lên mặt); sếp chọn laptop thay cuốn sách vì đây là nền tảng học IT. `AuthShell` đọc DOM để điều khiển Lumi, các form không phải tự báo: focus ô thường thì hạ laptop nhìn theo con trỏ chữ (`mode` 1, `lookX`), ô mật khẩu đang ẩn thì giơ laptop che mặt và huýt sáo (2), mật khẩu đang hiện thì hé mắt qua mép nắp (3), banner `role="alert"` xuất hiện thì kệ rung và Lumi lắc đầu (`shake`). Đăng ký (`progress`): mỗi ô điền đúng thì một cuốn sách bay từ phía form về một khe trống trên kệ, xoá một ô thì đúng cuốn đó bay ra; mỗi cuốn là một lớp state machine riêng (`lit` ≥ i+1), không dùng blend vì blend kéo lệch cả các cuốn đã nằm trên kệ. Đủ 4 cuốn thì kệ lấp lánh. Các màn khác (đăng nhập, quên/đặt lại mật khẩu, xác thực hai lớp) dùng `lit` = 14: kệ đầy sẵn, sách không bay. Quên mật khẩu có danh sách 3 bước đánh số tròn (`AuthSteps`) dưới nút gửi để cột form không trống. Màn "Kiểm tra email" (sau quên mật khẩu và sau đăng ký) canh trái như form, không icon tròn, email in đậm, cùng danh sách bước với bước 1 đã xong (✓ nền `success-soft`); vừa hiện thì Lumi phóng một máy bay giấy từ laptop, vòng lên rồi bay qua cửa sổ (trigger `send`, một lần). Giảm chuyển động thì vào thẳng tư thế và dừng vẽ.
- **Thanh toán thành công (`Receipt`, bố cục "cuống vé"):** cả trang là một dải nền `muted`, rộng tối đa 672px, vừa một màn laptop (674px) với đơn 2–3 khoá. Hàng tiêu đề canh trái nằm ngay trên mép vé, bên phải chừa chỗ cho Lumi `Stamp` đứng trên mép vé, cầm con dấu gỗ mặt cao su xanh. Tấm vé: dòng đầu "Đơn #mã · ngày · cách thanh toán" (mã viết mono), đường răng cưa có hai khấc ở hai mép (khấc cùng màu nền trang), các khoá đã mua (ảnh 16:9, tên, giảng viên, giá, giá gốc gạch nếu có giảm), dòng tổng thanh toán, đường răng cưa, rồi cuống vé nền `primary-soft` chứa hành động: "Vào học ngay" (khoá đầu tiên), "Đo kỹ năng", "Đơn hàng". Không tách section "Tiếp theo" riêng (sếp thấy chồng khối không hợp). Đang xác nhận (`mood` 0): Lumi có bong bóng ba chấm, giơ dấu định đóng rồi khựng lại lắc đầu, gõ chân chờ; cuống vé ghi "Đang chờ Stripe/VNPay xác nhận giao dịch…" kèm vòng xoay. Thanh toán xong (1): nhảy lên đóng "cộp" xuống đầu vé, toé mực xanh; dấu HTML "ĐÃ THANH TOÁN" kèm ngày hiện đúng khung chạm (533ms), đặt theo toạ độ `STAMP_HIT` trong `it-course-platform/rive/stamp.mjs`. Lớp Lumi `pointer-events-none` nên không chặn bấm. Câu dẫn trung tính: "Đơn hàng đã được xác nhận. Bạn có thể vào học ngay." (sếp bỏ các câu "Chúc bạn học vui", "…đã có trong Học tập của tôi"). Màu dấu là `success`, không dùng dấu đỏ. Thất bại và quá thời gian chờ không có Lumi, giữ khối icon tròn.
- **Onboarding (`/onboarding`, `OnboardingTrail`):** 3 câu nghề → kỹ năng → trình độ. Desktop chia 2 cột: bên trái là cột ink rộng 340–420px dính khi cuộn, có logo trắng và cảnh `Trail` (đường mòn dọc uốn từ đáy lên, 3 biển mốc gỗ có icon cặp/`</>`/3 vạch, cờ đích trên đồi có ánh bình minh). Con đường chính là thanh tiến độ: đoạn Lumi đã đi qua sáng một vệt xanh nhạt (đầu vệt luôn dưới chân Lumi); mỗi hàng là biển mốc, Lumi đứng cạnh, rồi nhãn HTML (tên bước + câu trả lời, ✓ `ink-success` khi xong, chấm `ink-builtin` ở bước đang chọn); nhãn "Đích" đứng cạnh lá cờ. Ô cảnh giữ đúng tỉ lệ 420:820 nên nhãn khớp mốc ở mọi chiều cao; canvas bị cắt bằng `overflow-hidden` vì ở màn 125% nó lố viewport 0,4px và làm hiện thanh cuộn. Bên phải: hàng "Bước x/3" + nút thoát ("Để sau" khi chưa chọn nghề, thoát không lưu, quay lại sau qua khung "Chọn mục tiêu" ở trang chủ hoặc Cài đặt; "Lưu rồi thoát" khi đã có câu trả lời), tiêu đề 26–32px, nội dung rộng tối đa 896px, chân trang dính (Quay lại / Bỏ qua ở bước cuối / Tiếp theo →). Mobile: dải ink trên cùng với cảnh `TrailWide` (đường ngang, tỉ lệ 400:120, rộng tối đa 512px, từ `sm` mờ 2 mép), biển mốc đứng sau-phải điểm dừng, hàng tên mốc bên dưới canh giữa dưới từng biển. Lựa chọn là hàng danh sách kẻ mảnh (icon 40px + nhãn + radio thật bên phải), không card; nghề có icon lucide riêng, trình độ có 3 vạch tự vẽ trùng biển mốc 3 kèm một câu mô tả; kỹ năng là chip có `+`/✓ và skeleton viên thuốc lúc tải. Đổi bước thì nội dung trượt 16px theo hướng đi (300ms, tắt khi giảm chuyển động). Lumi đeo ba lô cam leo núi (cuộn túi ngủ trên nóc, quai chéo trước ngực): bấm Tiếp theo thì đi bộ theo đường tới mốc kế (1s, nhún theo bước, nhìn về hướng đi), biển mốc chuyển từ xám sang xanh (đang chọn, có quầng) rồi xanh lá có dấu ✓; mỗi kỹ năng chọn thêm dán một patch tròn lên ba lô (tối đa 6), bỏ chọn thì patch bóc ra; chọn trình độ thì vạch trên biển mốc 3 sáng vàng; chọn nghề/trình độ thì Lumi nhún vui (`pick`). Hoàn tất thì Lumi lên đồi, cờ chữ "a" kéo lên và bung, Lumi nhảy giơ tay và đáp xuống trong 1,2s; trang chờ 1,5s rồi mới chuyển. Quầng sáng (dưới chân, sau biển, bình minh, loé ở đích) vẽ bằng hình tròn rồi bóp dẹt bằng nhóm cha, vì gradient tròn trong elip dẹt để lộ viền cứng. Giá trị điền sẵn từ lần trước được đặt thẳng (`step` = 10+n, `patchesNow`/`levelNow`), không diễn; giảm chuyển động thì đặt thẳng, input `still` = 1 giữ các vòng lặp nền (thở, chớp mắt, đom đóm, quầng) ở khung đầu, rồi dừng vẽ sau 400ms, không chờ chuyển trang.
- **Trang dạy học (`/teach`):** mạch "Theo một đơn hàng": một đơn hàng ví dụ đi qua 5 trạm (Soạn chương → Gửi duyệt → Học viên mua → Máy chấm bài → Tiền về bạn), chứng minh bằng cơ chế thật thay cho ảnh người và lời chứng thực (sếp chọn bố cục này trên trang chọn của impeccable). Mọi dữ liệu minh hoạ gắn nhãn "Ví dụ"; tỷ lệ chia và ngưỡng chi trả đọc từ `GET /api/revenue/terms`, không viết cứng.
  - **Hero:** dải ink tràn ngang; trái h1 tối đa 56px (từng chữ hiện so le `rise-in`, "Aolumi" tô `ink-builtin`) + đoạn dẫn nói Aolumi lo môi trường dạy + `TeachCta` (nút đặc tắt bóng màu trên ink, chữ phụ `ink-muted`); phải cảnh Rive `Studio` trên sân khấu `illus-stage` bo 28, rộng tối đa 540px, có nút tạm dừng góc dưới phải (WCAG 2.2.2). Mép dưới hero là dải 5 trạm ngang (mobile: dọc): đường kẻ tự vẽ (`draw-x`), chấm bật lên (`pop-in`), mỗi trạm là link neo xuống khối của nó; dòng chú "Ví dụ · Một đơn hàng của khoá …" lấy tên khoá thật.
  - **Khối trạm:** nền xen trắng / `muted`, `overflow-x: clip` để khối trượt vào từ phải không làm tràn ngang; lưới 3 cột (rail 96px · chữ 440px · minh hoạ), mobile rail 32px. Đường dọc 2px nối các chấm số, phần đã cuộn qua tô `primary` theo tiến độ cuộn; chấm bật `primary` khi khối vào 40% màn hình; tên trạm nằm dưới chấm, nền trùng nền section để che đường. Tên trạm có trong h2 dạng `sr-only`, không dùng nhãn nhỏ trên h2. Minh hoạ là mảnh giao diện thật trong panel bo 18 `shadow-lg`: khung chương 3 bài tô màu theo loại, checklist đúng `course-checklist`, dòng đơn hàng có ảnh bìa thật của khoá mẫu, máy chấm nền ink mono, phiếu chi trả kỳ tháng (thanh chia `primary`/`secondary` + cuống viền đứt có hai khuyết tròn). Hai nấc giảng viên là hai cột kẻ trên (cột cao cấp kẻ `primary`, 3 điều kiện đánh số).
  - **Thanh tiến độ dính:** viên `card` nhỏ dính dưới header (desktop căn phải) khi cuộn qua các trạm: 5 vạch, mã đơn, "Trạm n/5 · tên trạm"; ẩn khi ra khỏi vùng trạm.
  - **Chuyển động:** chữ và demo trượt vào (`Arrive`) chỉ khi phần tử nằm dưới màn hình lúc tải; còn lại hiện sẵn trạng thái cuối (không JS, giảm chuyển động, tải giữa trang). Bài học trượt so le, checklist tích 260ms/dòng rồi chip "Chờ duyệt" → "Đã duyệt", test chạy lần lượt kèm thanh tiến độ, phiếu chi trả mở bằng `clip-path` 700ms và số dư đếm lên.
  - **Khép trang:** bảng clapperboard ink trên nền trắng: thanh đập sọc nghiêng ngược với sọc thân bảng (khép lại thành chữ V), bản lề trái; lọt màn hình thì thanh đang mở 10° đập xuống 200ms ease-in, thân bảng giật nhẹ (`slate-hit`). Ô Khoá / Chương / Bài / Ngày là đường kẻ, không đóng khung; ngày là hôm nay giờ Việt Nam. Bên phải là Lumi đạo diễn (`Action`).
  - **Lumi trong studio quay bài:** `Studio` 600×460: Lumi ngồi sau bàn gỗ, tay đặt trên bàn; tường ô tiêu âm, đèn REC, neon chữ "a", kệ sách + chậu cây, poster terminal; màn hình code có webcam đèn đỏ bên trái bàn, micro podcast tay đỡ kẹp mép phải, cốc bốc hơi. Lặp 8s: nói, tay trái giảng, tay phải gõ thì màn hình hiện thêm dòng code, cười; mắt theo con trỏ (`lookX`/`lookY`); rê hoặc focus nút chính (`cta`) thì vẫy tay mời. `Action` 380×300: Lumi cầm loa cam, khi bảng đập (`go`) thì giơ loa, 3 vòng sóng toả hai nhịp, tay kia hô, rồi giữ tư thế cuối. Giảm chuyển động: `Studio` không autoplay, `Action` vào thẳng tư thế cuối (`still` = 1).
- **Ảnh tìm trên web:** chỉ giấy phép CC0 / PD / CC BY, ghi nguồn nhỏ ngay dưới khối dùng ảnh. Hiện trang không dùng ảnh web nào.

## Do's and Don'ts

### Do:
- **Do** dùng token ngữ nghĩa (`text-success`, `bg-warning-soft`, `border-danger-border`, `bg-ink`) cho mọi màu trạng thái.
- **Do** để badge trạng thái có chữ, và kèm icon khi đứng một mình.
- **Do** dùng `bg-primary text-primary-foreground` khi đặt chữ lên nền màu chính, để theme tối tự đổi sang chữ tối.
- **Do** dùng `card-interactive` cho mọi thẻ bấm được (card khoá học, ô danh mục), thay vì tự viết lại hover/focus.
- **Do** viết số liệu đo được (thời lượng, số test, ms, mã) bằng JetBrains Mono.
- **Do** thêm token mới vào `globals.css` theo cặp sáng / tối khi cần màu mới.

### Don't:
- **Don't** dùng class màu Tailwind thô (`bg-green-100`, `text-blue-600`) hay mã hex trong component. Biểu đồ Recharts là ngoại lệ duy nhất, vì thuộc tính SVG không đọc được biến CSS.
- **Don't** viết `dark:` để đổi màu trong component. Theme tối đến từ token.
- **Don't** dùng màu thang năng lực (`skill-*`) làm màu chữ, vì không đạt 4.5:1 trên nền trắng.
- **Don't** đặt nhãn kicker / eyebrow nhỏ viết hoa phía trên tiêu đề. Tiêu đề tự đủ sức nặng.
- **Don't** dùng gradient chữ, kính mờ trang trí, viền màu dày bên trái card, hay bóng cứng không nhoè.
- **Don't** dùng hai nút cam trên một màn hình.
- **Don't** đổi viền card sang xanh khi hover. Viền `primary` là ngôn ngữ "đã chọn" (đáp án quiz, bộ lọc đang áp).
- **Don't** hiện % thành thạo topic suy ra từ quiz hay bài code trong khoá. Năng lực chỉ đến từ bài đánh giá kỹ năng của nền tảng.

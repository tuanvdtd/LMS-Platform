// Nội dung + khung HTML của mọi email. Hàm thuần, không đọc env → test và xem trước được mà không cần dựng app.
// Email client (Gmail, Outlook) bỏ <style>, flexbox và SVG → bố cục bằng table + style inline,
// hình vẽ (logo, nhà ga trên thanh tiến trình) ghép từ các ô bo tròn.

export interface Mail {
  subject: string;
  html: string;
}

// Tên khoá / lý do là nội dung người dùng nhập, URL có ký tự & → escape trước khi chèn vào HTML.
export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

type StepState = 'done' | 'current' | 'failed' | 'todo';
type Step = [label: string, state: StepState];

interface Content {
  subject: string;
  // Dòng xem trước cạnh tiêu đề trong hộp thư.
  preheader: string;
  status?: ['success' | 'danger', string];
  heading: string;
  // HTML: phần nào do người dùng nhập thì nơi gọi phải escapeHtml trước.
  body: string;
  // Văn bản thô của người duyệt, escape ở đây.
  reason?: string;
  // HTML đặt ngoài <p> của body (bảng đơn hàng).
  block?: string;
  steps?: Step[];
  cta: [label: string, url: string];
  expiry?: string;
  note?: string;
}

const SANS =
  "'Be Vietnam Pro',-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace";
const C = {
  ink: '#0f172a',
  inkFg: '#f8fafc',
  inkBlue: '#60a5fa',
  primary: '#2563eb',
  text: '#334155',
  muted: '#64748b',
  border: '#e2e8f0',
  page: '#f1f5f9',
  panel: '#f8fafc',
  success: ['#15803d', '#f0fdf4', '#bbf7d0'],
  danger: ['#b91c1c', '#fef2f2', '#fecaca'],
} as const;

const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
// Ô rỗng vẫn phải có nội dung, không thì vài client co nó về 0.
const BLANK = 'font-size:0;line-height:0';

// Kích thước đặt trên <div> bên trong ô: đặt trên <td> thì ô bị hàng kéo giãn, hình tròn thành hình thuốc.
const dot = (size: number, style: string, inner = '&nbsp;') =>
  `<td width="${size}" valign="middle" style="${BLANK}"><div style="width:${size}px;height:${size}px;border-radius:${size}px;box-sizing:border-box;${style}">${inner}</div></td>`;

// Logo: chữ "a" kiêm bong bóng lời nói, giống ký hiệu trên web. Một khối xanh bo tròn bên trái,
// góc dưới trái để nhọn làm đuôi bong bóng, lỗ tròn màu nền nằm lệch trái; cạnh phải thẳng là nét sổ của chữ "a".
const logo = `<table ${TABLE}><tr>
<td width="20" valign="middle" style="${BLANK}"><div style="width:20px;height:18px;border-radius:9px 3px 3px 0;background:${C.inkBlue}"><div style="width:8px;height:8px;margin:5px 0 0 5px;display:inline-block;border-radius:8px;background:${C.ink}">&nbsp;</div></div></td>
<td style="padding-left:9px;font-family:${SANS};font-size:19px;font-weight:600;letter-spacing:-0.01em;color:${C.inkFg}">aolumi</td>
</tr></table>`;

function station(state: StepState): string {
  const filled = (bg: string, mark: string) =>
    dot(
      24,
      `background:${bg};color:#ffffff;font-family:${SANS};font-size:13px;font-weight:700;line-height:24px;text-align:center`,
      mark,
    );
  const ring = (color: string, inner?: string) =>
    dot(24, `border:2px solid ${color};background:#ffffff`, inner);
  if (state === 'done') return filled(C.primary, '&#10003;');
  if (state === 'failed') return filled(C.danger[0], '&#10005;');
  if (state === 'current')
    return ring(
      C.primary,
      `<div style="width:8px;height:8px;border-radius:4px;background:${C.primary};margin:6px auto 0">&nbsp;</div>`,
    );
  return ring('#cbd5e1');
}

// Tuyến đường nằm ngang: đoạn nối sau một ga chỉ tô xanh khi ga đó đã xong.
function route(steps: Step[]): string {
  const labelColor: Record<StepState, string> = {
    done: C.ink,
    current: C.primary,
    failed: C.danger[0],
    todo: C.muted,
  };
  const line = (on: boolean, show: boolean) =>
    `<td width="50%" style="${BLANK}"><div style="height:2px;background:${!show ? 'transparent' : on ? C.primary : C.border}">&nbsp;</div></td>`;
  const cells = steps
    .map(
      (
        [label, state],
        i,
      ) => `<td width="${100 / steps.length}%" valign="top" align="center">
<table ${TABLE} width="100%"><tr>${line(steps[i - 1]?.[1] === 'done', i > 0)}${station(state)}${line(state === 'done', i < steps.length - 1)}</tr></table>
<div style="padding:10px 4px 0;font-family:${SANS};font-size:13px;line-height:1.4;font-weight:600;color:${labelColor[state]}">${label}</div>
</td>`,
    )
    .join('');
  return `<table ${TABLE} width="100%" style="margin:28px 0 0;background:${C.panel};border:1px solid ${C.border};border-radius:10px;border-collapse:separate"><tr><td style="padding:20px 8px">
<table ${TABLE} width="100%"><tr>${cells}</tr></table>
</td></tr></table>`;
}

function render(c: Content): Mail {
  const [ctaLabel, ctaUrl] = c.cta;
  const href = escapeHtml(ctaUrl);
  const p = `margin:0;font-family:${SANS};font-size:15px;line-height:1.65;color:${C.text}`;
  const small = `margin:0;font-family:${SANS};font-size:13px;line-height:1.6;color:${C.muted}`;

  let status = '';
  if (c.status) {
    const [fg, bg, border] = C[c.status[0]];
    const mark = c.status[0] === 'success' ? '&#10003;' : '&#10005;';
    status = `<table ${TABLE} style="margin:0 0 14px"><tr><td style="padding:3px 12px;background:${bg};border:1px solid ${border};border-radius:999px;font-family:${SANS};font-size:12px;font-weight:600;line-height:1.5;color:${fg}">${mark}&nbsp; ${c.status[1]}</td></tr></table>`;
  }

  const reason = c.reason
    ? `<table ${TABLE} width="100%" style="margin:20px 0 0"><tr><td style="padding:14px 16px;background:${C.danger[1]};border:1px solid ${C.danger[2]};border-radius:8px">
<p style="${small};font-size:12px;font-weight:600;color:${C.danger[0]}">Nhận xét của người duyệt</p>
<p style="${p};padding-top:4px;color:${C.ink}">${escapeHtml(c.reason).replace(/\n/g, '<br>')}</p>
</td></tr></table>`
    : '';

  const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(c.subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&family=JetBrains+Mono&display=swap" rel="stylesheet">
<style>
body{margin:0;padding:0;background:${C.page}}
@media (max-width:620px){.px{padding-left:24px!important;padding-right:24px!important}.h1{font-size:24px!important}}
</style>
</head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(c.preheader)}</div>
<table ${TABLE} width="100%" bgcolor="${C.page}"><tr><td align="center" style="padding:32px 12px">
<table ${TABLE} width="600" style="width:100%;max-width:600px">
<tr><td class="px" bgcolor="${C.ink}" style="padding:28px 40px 34px;background:${C.ink};border-radius:14px 14px 0 0">
${logo}
<div style="height:32px;${BLANK}">&nbsp;</div>
${status}<h1 class="h1" style="margin:0;font-family:${SANS};font-size:28px;line-height:1.25;font-weight:800;letter-spacing:-0.01em;color:${C.inkFg}">${c.heading}</h1>
</td></tr>
<tr><td class="px" bgcolor="#ffffff" style="padding:32px 40px 36px;background:#ffffff;border:1px solid ${C.border};border-top:0;border-radius:0 0 14px 14px">
<p style="${p}">${c.body}</p>
${reason}${c.block ?? ''}${c.steps ? route(c.steps) : ''}
<table ${TABLE} style="margin:28px 0 0"><tr><td bgcolor="${C.primary}" style="background:${C.primary};border-radius:8px"><a href="${href}" target="_blank" style="display:inline-block;padding:13px 28px;font-family:${SANS};font-size:15px;font-weight:600;line-height:1.3;color:#ffffff;text-decoration:none">${ctaLabel}</a></td></tr></table>
${c.expiry ? `<p style="${small};padding-top:12px">Liên kết có hiệu lực trong <b style="color:${C.ink}">${c.expiry}</b>.</p>` : ''}
<div style="margin:28px 0 20px;height:1px;background:${C.border};${BLANK}">&nbsp;</div>
<p style="${small}">Nếu nút không hoạt động, vui lòng mở liên kết sau trong trình duyệt:</p>
<p style="${small};padding-top:4px;font-family:${MONO};font-size:12px;word-break:break-all"><a href="${href}" target="_blank" style="color:${C.primary};text-decoration:none">${href}</a></p>
${c.note ? `<p style="${small};padding-top:16px">${c.note}</p>` : ''}
</td></tr>
<tr><td align="center" style="padding:24px 16px 0">
<p style="${small};font-size:12px">Aolumi · Khoá học IT chấm bài tự động, gợi ý theo năng lực thực tế</p>
<p style="${small};font-size:12px">Đây là email tự động, vui lòng không trả lời.</p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`;
  return { subject: c.subject, html };
}

export const verificationMail = (url: string) =>
  render({
    subject: 'Xác minh email Aolumi',
    preheader: 'Xác minh email để kích hoạt tài khoản của bạn.',
    heading: 'Xác minh email để bắt đầu học',
    body: 'Cảm ơn bạn đã đăng ký Aolumi. Vui lòng xác minh địa chỉ email để kích hoạt tài khoản.',
    steps: [
      ['Tạo tài khoản', 'done'],
      ['Xác minh email', 'current'],
      ['Bắt đầu học', 'todo'],
    ],
    cta: ['Xác minh email', url],
    expiry: '24 giờ',
    note: 'Nếu bạn không đăng ký Aolumi, vui lòng bỏ qua email này. Tài khoản sẽ không được kích hoạt.',
  });

export const resetPasswordMail = (url: string, login?: string) =>
  render({
    subject: 'Đặt lại mật khẩu Aolumi',
    preheader: 'Tạo mật khẩu mới cho tài khoản Aolumi của bạn.',
    heading: 'Đặt lại mật khẩu của bạn',
    body: `Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản Aolumi ${login ? `<b>${escapeHtml(login)}</b>` : 'gắn với email này'}. Sau khi đổi mật khẩu, mọi thiết bị đang đăng nhập sẽ được đăng xuất.`,
    cta: ['Đặt mật khẩu mới', url],
    expiry: '1 giờ',
    note: 'Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này. Mật khẩu hiện tại không thay đổi.',
  });

export const staffInviteMail = (url: string, login: string) =>
  render({
    subject: 'Lời mời làm kiểm duyệt viên Aolumi',
    preheader: 'Đặt mật khẩu để bắt đầu duyệt khoá học trên Aolumi.',
    heading: 'Bạn được mời làm kiểm duyệt viên',
    body: `Aolumi mời bạn tham gia đội kiểm duyệt: xem các khoá học giảng viên gửi lên và quyết định khoá nào đủ chất lượng để xuất bản. Đặt mật khẩu để kích hoạt tài khoản, sau đó đăng nhập bằng <b>${escapeHtml(login)}</b>.`,
    steps: [
      ['Nhận lời mời', 'done'],
      ['Đặt mật khẩu', 'current'],
      ['Duyệt khoá học', 'todo'],
    ],
    cta: ['Đặt mật khẩu', url],
    expiry: '1 giờ',
    note: 'Nếu liên kết hết hạn, vui lòng liên hệ quản trị viên để nhận lời mời mới.',
  });

export function courseReviewedMail(
  feUrl: string,
  title: string,
  approved: boolean,
  reason: string | null,
) {
  const t = `<b style="color:${C.ink}">${escapeHtml(title)}</b>`;
  const url = `${feUrl}/instructor/courses`;
  return approved
    ? render({
        subject: `Khoá học "${title}" đã được duyệt`,
        preheader:
          'Khoá học đã qua kiểm duyệt và đang hiển thị trên Aolumi.',
        status: ['success', 'Đã duyệt'],
        heading: 'Khoá học của bạn đã được xuất bản',
        body: `${t} đã qua kiểm duyệt và hiện có mặt trên Aolumi. Học viên có thể tìm thấy và đăng ký ngay từ bây giờ.`,
        steps: [
          ['Gửi duyệt', 'done'],
          ['Kiểm duyệt', 'done'],
          ['Xuất bản', 'done'],
        ],
        cta: ['Xem khoá học của bạn', url],
      })
    : render({
        subject: `Khoá học "${title}" chưa được duyệt`,
        preheader: 'Xem nhận xét của người duyệt để chỉnh sửa và gửi duyệt lại.',
        status: ['danger', 'Chưa được duyệt'],
        heading: 'Khoá học cần chỉnh sửa thêm',
        body: `${t} chưa đạt ở lần kiểm duyệt này. Vui lòng xem nhận xét bên dưới để chỉnh sửa. Bạn có thể gửi duyệt lại bất cứ lúc nào.`,
        reason: reason ?? '',
        steps: [
          ['Gửi duyệt', 'done'],
          ['Cần chỉnh sửa', 'failed'],
          ['Xuất bản', 'todo'],
        ],
        cta: ['Chỉnh sửa khoá học', url],
      });
}

export function instructorApplicationReviewedMail(
  feUrl: string,
  approved: boolean,
  reason: string | null,
) {
  return approved
    ? render({
        subject: 'Bạn đã là giảng viên cao cấp Aolumi',
        preheader:
          'Đơn của bạn đã được duyệt. Bạn có thể đặt giá cho khoá học.',
        status: ['success', 'Đã duyệt'],
        heading: 'Bạn đã là giảng viên cao cấp',
        body: 'Đơn đăng ký giảng viên cao cấp của bạn đã được duyệt. Bạn có thể đặt giá cho các khoá học của mình ngay từ bây giờ.',
        steps: [
          ['Gửi đơn', 'done'],
          ['Xét duyệt', 'done'],
          ['Đặt giá khoá học', 'current'],
        ],
        cta: ['Đặt giá cho khoá học', `${feUrl}/instructor/courses`],
      })
    : render({
        subject: 'Đơn giảng viên cao cấp chưa được duyệt',
        preheader: 'Xem nhận xét của người duyệt để bổ sung và gửi lại đơn.',
        status: ['danger', 'Chưa được duyệt'],
        heading: 'Đơn giảng viên cao cấp cần bổ sung',
        body: 'Đơn đăng ký giảng viên cao cấp của bạn chưa được duyệt ở lần này. Vui lòng xem nhận xét bên dưới để bổ sung. Bạn có thể gửi lại đơn bất cứ lúc nào.',
        reason: reason ?? '',
        steps: [
          ['Gửi đơn', 'done'],
          ['Cần bổ sung', 'failed'],
          ['Giảng viên cao cấp', 'todo'],
        ],
        cta: ['Sửa đơn và gửi lại', `${feUrl}/instructor/verification`],
      });
}

// Giảng viên nhắc học viên từ dashboard. Lời nhắn do giảng viên nhập → escape, giữ xuống dòng.
export function courseNudgeMail(
  feUrl: string,
  a: { instructorName: string; courseTitle: string; courseSlug: string; kind: 'reminder' | 'encourage'; message: string },
) {
  const reminder = a.kind === 'reminder';
  return render({
    subject: reminder ? `Khoá "${a.courseTitle}" đang chờ bạn quay lại` : `Lời động viên từ giảng viên khoá "${a.courseTitle}"`,
    preheader: `${a.instructorName} gửi bạn một lời nhắn về khoá học.`,
    heading: reminder ? 'Giảng viên nhắc bạn quay lại học' : 'Giảng viên gửi bạn lời động viên',
    body: `${escapeHtml(a.instructorName)} gửi bạn lời nhắn về khoá <b style="color:${C.ink}">${escapeHtml(a.courseTitle)}</b>:<br><br>${escapeHtml(a.message).replace(/\n/g, '<br>')}`,
    cta: ['Tiếp tục học', `${feUrl}/learn/${encodeURIComponent(a.courseSlug)}`],
    note: 'Bạn nhận email này vì đang học khoá này trên Aolumi.',
  });
}

const vnDateTime = (d: Date) => {
  const v = new Date(d.getTime() + 7 * 3_600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(v.getUTCHours())}:${p(v.getUTCMinutes())} ngày ${p(v.getUTCDate())}/${p(v.getUTCMonth() + 1)}/${v.getUTCFullYear()}`;
};

// Admin khoá tài khoản. Lý do do admin nhập → render() tự escape qua trường reason.
export function accountLockedMail(feUrl: string, reason: string, until: Date | null) {
  const when = until ? `đến ${vnDateTime(until)}` : 'vĩnh viễn';
  return render({
    subject: 'Tài khoản Aolumi của bạn đã bị khoá',
    preheader: `Tài khoản bị khoá ${when}. Xem lý do trong email.`,
    status: ['danger', 'Đã khoá'],
    heading: 'Tài khoản của bạn đã bị khoá',
    body: `Quản trị viên đã khoá tài khoản của bạn ${when}. Trong thời gian này, bạn không thể đăng nhập và mọi thiết bị đã được đăng xuất. Lý do:`,
    reason,
    cta: ['Xem điều khoản sử dụng', `${feUrl}/terms`],
    note: 'Nếu bạn cho rằng đây là nhầm lẫn, hãy liên hệ đội ngũ hỗ trợ của Aolumi.',
  });
}

// Admin gỡ khoá đang bán / bài blog. Lý do do admin nhập → render() tự escape qua trường reason.
export function contentRemovedMail(feUrl: string, a: { kind: 'course' | 'post'; title: string; reason: string; courseId?: string }) {
  const course = a.kind === 'course';
  const noun = course ? 'Khoá học' : 'Bài viết';
  const t = `<b style="color:${C.ink}">${escapeHtml(a.title)}</b>`;
  return render({
    subject: `${noun} "${a.title}" đã bị gỡ khỏi Aolumi`,
    preheader: `${noun} không còn hiển thị công khai. Xem lý do trong email.`,
    status: ['danger', 'Đã gỡ'],
    heading: `${noun} của bạn đã bị gỡ`,
    body: course
      ? `${t} đã bị gỡ khỏi catalog và tạm ngừng bán. Học viên đã ghi danh vẫn có thể tiếp tục học. Lý do:`
      : `${t} không còn hiển thị ở trang Bài viết. Lý do:`,
    reason: a.reason,
    cta: course ? ['Chỉnh sửa và gửi duyệt lại', `${feUrl}/instructor/courses/${a.courseId}/manage/goals`] : ['Xem bài viết của tôi', `${feUrl}/posts`],
    note: 'Nếu bạn cho rằng đây là nhầm lẫn, vui lòng liên hệ <a href="mailto:support@aolumi.tech">support@aolumi.tech</a>.',
  });
}

// Báo đổi tài khoản nhận tiền: phòng khi người khác chiếm phiên đăng nhập rồi đổi nơi nhận doanh thu.
export function payoutAccountChangedMail(feUrl: string, a: { accountName: string; masked: string; at: Date }) {
  return render({
    subject: 'Tài khoản nhận tiền Aolumi của bạn vừa được đổi',
    preheader: `Doanh thu sẽ chuyển vào tài khoản ${a.masked} từ kỳ chi trả tới.`,
    heading: 'Tài khoản nhận tiền vừa được đổi',
    body: `Lúc ${vnDateTime(a.at)}, tài khoản nhận doanh thu của bạn đã được đổi sang <b style="color:${C.ink}">${escapeHtml(a.accountName)}</b> · <span style="font-family:${MONO}">${a.masked}</span>. Doanh thu các kỳ chưa chi sẽ chuyển vào tài khoản này.`,
    cta: ['Xem tài khoản nhận tiền', `${feUrl}/instructor/payout`],
    note: 'Nếu bạn không thực hiện thay đổi này, hãy đổi mật khẩu ngay và liên hệ đội ngũ hỗ trợ của Aolumi trước kỳ chi trả.',
  });
}

const vnd = (n: number) => `${n.toLocaleString('vi-VN')} ₫`;

const CELL = `padding:12px 16px;font-family:${SANS};font-size:14px;line-height:1.5;color:${C.ink}`;
const row = (label: string, value: string, style = '') =>
  `<tr><td valign="top" style="${CELL};${style}">${label}</td><td valign="top" align="right" style="${CELL};white-space:nowrap;${style}">${value}</td></tr>`;
const courseRow = (i: { title: string; listPriceAmount: number; unitPriceAmount: number }) => {
  const old = i.unitPriceAmount < i.listPriceAmount ? `<br><s style="font-size:12px;color:${C.muted}">${vnd(i.listPriceAmount)}</s>` : '';
  return row(`<b>${escapeHtml(i.title)}</b>`, `${vnd(i.unitPriceAmount)}${old}`, `border-bottom:1px solid ${C.border}`);
};
const sheet = (rows: string[]) =>
  `<table ${TABLE} width="100%" style="margin:24px 0 0;background:${C.panel};border:1px solid ${C.border};border-radius:10px;border-collapse:separate">${rows.join('')}</table>`;

export interface OrderMail {
  id: string;
  paidAt: Date;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  items: { title: string; slug: string; listPriceAmount: number; unitPriceAmount: number }[];
}

export function orderConfirmedMail(feUrl: string, o: OrderMail) {
  const code = `#${o.id.slice(-8).toUpperCase()}`;
  const sums = o.discountAmount > 0 ? [row('Tạm tính', vnd(o.subtotalAmount), 'padding-bottom:0'), row('Giảm giá', `−${vnd(o.discountAmount)}`, `padding-bottom:0;color:${C.success[0]}`)] : [];
  const [first] = o.items;
  return render({
    subject: `Xác nhận đơn hàng ${code}`,
    preheader: `Đơn hàng ${vnd(o.totalAmount)} đã được thanh toán. Bạn có thể vào học ngay.`,
    status: ['success', 'Đã thanh toán'],
    heading: 'Thanh toán thành công',
    body: `Cảm ơn bạn đã mua khoá học trên Aolumi. Đơn hàng <b style="color:${C.ink};font-family:${MONO}">${code}</b> đã được thanh toán lúc ${vnDateTime(o.paidAt)}. Bạn có thể vào học ngay.`,
    block: sheet([...o.items.map(courseRow), ...sums, row('<b>Tổng thanh toán</b>', `<b style="font-size:17px">${vnd(o.totalAmount)}</b>`)]),
    cta: o.items.length === 1 ? ['Vào học ngay', `${feUrl}/learn/${encodeURIComponent(first.slug)}`] : ['Vào học ngay', `${feUrl}/my-learning`],
    note: `Bạn có thể xem lại đơn hàng trong mục <a href="${feUrl}/orders" target="_blank" style="color:${C.primary}">Đơn hàng</a>.`,
  });
}

export interface EnrolledMail {
  title: string;
  slug: string;
  listPriceAmount: number;
  // null = khoá miễn phí sẵn, không dùng mã.
  couponCode: string | null;
}

export function enrolledMail(feUrl: string, e: EnrolledMail) {
  return render({
    subject: `Bạn đã ghi danh khoá "${e.title}"`,
    preheader: 'Khoá học đã sẵn sàng. Bạn có thể vào học ngay.',
    status: ['success', 'Đã ghi danh'],
    heading: 'Ghi danh thành công',
    body: `Bạn đã ghi danh khoá <b style="color:${C.ink}">${escapeHtml(e.title)}</b>${e.couponCode ? ' bằng mã giảm giá' : ''}. Bạn có thể vào học ngay.`,
    block: e.couponCode
      ? sheet([courseRow({ ...e, unitPriceAmount: 0 }), row('Mã giảm giá', `<b style="font-family:${MONO}">${escapeHtml(e.couponCode)}</b>`)])
      : undefined,
    cta: ['Vào học ngay', `${feUrl}/learn/${encodeURIComponent(e.slug)}`],
    note: `Bạn có thể xem lại khoá học trong mục <a href="${feUrl}/my-learning" target="_blank" style="color:${C.primary}">Học tập của tôi</a>.`,
  });
}

export function refundIssuedMail(feUrl: string, a: { courseTitle: string; amount: number }) {
  return render({
    subject: `Đã hoàn ${vnd(a.amount)} cho khoá "${a.courseTitle}"`,
    preheader: 'Khoản tiền được hoàn về phương thức thanh toán ban đầu, thường trong 5–10 ngày làm việc.',
    status: ['success', 'Đã hoàn tiền'],
    heading: 'Yêu cầu hoàn tiền đã được xử lý',
    body: `Aolumi đã hoàn <b style="color:${C.ink}">${vnd(a.amount)}</b> cho khoá <b style="color:${C.ink}">${escapeHtml(a.courseTitle)}</b> về phương thức thanh toán ban đầu. Tuỳ ngân hàng, khoản tiền thường về tài khoản trong 5–10 ngày làm việc. Quyền học khoá này đã kết thúc.`,
    cta: ['Xem đơn hàng', `${feUrl}/orders`],
  });
}

// Lý do do admin nhập → render() tự escape qua trường reason.
export function refundRejectedMail(feUrl: string, a: { courseTitle: string; reason: string }) {
  return render({
    subject: `Yêu cầu hoàn tiền khoá "${a.courseTitle}" chưa được chấp nhận`,
    preheader: 'Xem lý do trong email.',
    status: ['danger', 'Từ chối'],
    heading: 'Yêu cầu hoàn tiền chưa được chấp nhận',
    body: `Yêu cầu hoàn tiền khoá <b style="color:${C.ink}">${escapeHtml(a.courseTitle)}</b> của bạn chưa được chấp nhận. Bạn vẫn có thể tiếp tục học khoá này. Lý do:`,
    reason: a.reason,
    cta: ['Xem đơn hàng', `${feUrl}/orders`],
    note: 'Nếu bạn cho rằng đây là nhầm lẫn, hãy liên hệ đội ngũ hỗ trợ của Aolumi.',
  });
}

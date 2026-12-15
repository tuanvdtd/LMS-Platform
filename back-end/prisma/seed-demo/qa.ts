import prismaPkg from '@prisma/client';

const { PrismaClient } = prismaPkg;
const MIN = 60_000;
const DAY = 24 * 60 * MIN;

// who: 'teacher' | 'asker' | 'peer' (một học viên khác). replyTo: chỉ số câu trả lời trước trong cùng câu hỏi.
type Reply = { who: 'teacher' | 'asker' | 'peer'; gapMin: number; text: string; replyTo?: number };
type Q = { lecture: string; daysAgo: number; text: string; replies: Reply[] };

// Theo tiêu đề khoá → tiêu đề bài giảng (khớp đúng). Câu không có trả lời của giảng viên → hiện ở lọc "Chưa trả lời".
const BANK: Record<string, Q[]> = {
  'HTML & CSS cho người mới bắt đầu': [
    {
      lecture: 'Box model: margin, padding, border và box-sizing', daysAgo: 18,
      text: 'Em đặt `width: 300px` và `padding: 20px` mà phần tử lại rộng 340px. Có nên để `box-sizing: border-box` cho mọi phần tử luôn không ạ?',
      replies: [{ who: 'teacher', gapMin: 140, text: 'Nên bạn nhé. Đặt `*, *::before, *::after { box-sizing: border-box; }` ở đầu file CSS, khi đó width đã gồm cả padding và border nên tính kích thước dễ hơn nhiều.' }],
    },
    {
      lecture: 'Flexbox: căn hàng ngang, dọc và chia khoảng cách', daysAgo: 12,
      text: 'Khi đổi `flex-direction: column` thì `justify-content` và `align-items` có đổi vai cho nhau không ạ? Em hay bị nhầm hai cái này.',
      replies: [
        { who: 'peer', gapMin: 35, text: 'Có bạn ơi. `justify-content` luôn theo trục chính, nên khi column thì nó căn theo chiều dọc, còn `align-items` thành chiều ngang.' },
        { who: 'teacher', gapMin: 90, replyTo: 0, text: 'Đúng rồi. Mẹo nhớ: justify đi theo hướng của flex-direction, align đi theo hướng vuông góc với nó.' },
      ],
    },
    {
      lecture: 'Responsive với media query và thiết kế mobile-first', daysAgo: 3,
      text: 'Làm mobile-first thì media query nên viết `min-width` hay `max-width` ạ? Em xem mấy bài trên mạng mỗi bài viết một kiểu.',
      replies: [],
    },
    {
      lecture: 'Dựng trang giới thiệu cá nhân và đưa lên hosting miễn phí', daysAgo: 1,
      text: 'Em đưa trang lên GitHub Pages thì mất hết CSS, chạy trên máy vẫn bình thường. Em đang để đường dẫn là `/css/style.css`.',
      replies: [{ who: 'peer', gapMin: 50, text: 'Mình từng bị y hệt, bỏ dấu `/` ở đầu thành `css/style.css` là được. Repo không nằm ở gốc tên miền nên đường dẫn tuyệt đối bị sai.' }],
    },
  ],
  'JavaScript nền tảng cho người mới': [
    {
      lecture: 'Toán tử, so sánh == và === và câu lệnh if', daysAgo: 20,
      text: 'Sao `[] == false` lại ra `true` ạ? Mảng rỗng thì vẫn là truthy mà.',
      replies: [{ who: 'teacher', gapMin: 180, text: 'Vì `==` ép kiểu trước khi so: `false` thành `0`, `[]` thành chuỗi rỗng rồi thành `0`, nên hai bên bằng nhau. Còn truthy chỉ áp dụng khi đặt mảng vào `if`. Đây là lý do khoá học khuyên luôn dùng `===`.' }],
    },
    {
      lecture: 'DOM: chọn phần tử, đổi nội dung và bắt sự kiện', daysAgo: 14,
      text: 'Em gắn `addEventListener` cho các nút trong vòng `for (var i = 0; ...)`, bấm nút nào cũng in ra chỉ số cuối cùng. Em sai ở đâu ạ?',
      replies: [{ who: 'teacher', gapMin: 120, text: '`var` dùng chung một biến `i` cho cả vòng lặp, lúc bấm thì vòng lặp đã chạy xong. Đổi sang `let i` là mỗi lần lặp có một biến riêng.' }],
    },
    {
      lecture: 'Mảng và object: map, filter, reduce', daysAgo: 9,
      text: 'Em gọi `reduce` trên mảng rỗng thì bị lỗi `Reduce of empty array with no initial value`. Lúc nào cũng phải truyền giá trị khởi tạo ạ?',
      replies: [
        { who: 'peer', gapMin: 25, text: 'Mình thì luôn truyền, ví dụ tính tổng thì `arr.reduce((s, x) => s + x, 0)`.' },
        { who: 'asker', gapMin: 40, replyTo: 0, text: 'Cảm ơn bạn, thêm `0` vào là hết lỗi thật.' },
        { who: 'teacher', gapMin: 200, text: 'Nên truyền bạn nhé. Không có giá trị khởi tạo thì `reduce` lấy phần tử đầu làm điểm bắt đầu, mảng rỗng sẽ báo lỗi, còn mảng object thì kết quả dễ sai kiểu.' },
      ],
    },
    {
      lecture: 'Bất đồng bộ với Promise và async/await', daysAgo: 2,
      text: 'Em viết `items.forEach(async (x) => { await save(x) })` mà các request không chạy lần lượt, hàm bên ngoài còn kết thúc trước. Em nên viết lại thế nào ạ?',
      replies: [],
    },
    {
      lecture: 'Biến let, const và các kiểu dữ liệu cơ bản', daysAgo: 0,
      text: 'Khai báo mảng bằng `const` mà vẫn `push` thêm phần tử được. Vậy `const` khác `let` ở chỗ nào ạ?',
      replies: [],
    },
  ],
  'Angular thực chiến cho dự án doanh nghiệp': [
    {
      lecture: 'Signals: signal, computed và effect', daysAgo: 11,
      text: 'Khi nào nên dùng `effect` thay cho `computed` ạ? Em đang dùng `effect` để cập nhật một signal khác.',
      replies: [{ who: 'teacher', gapMin: 160, text: 'Giá trị suy ra từ signal khác thì dùng `computed`. `effect` chỉ để làm việc bên ngoài như ghi localStorage hay gọi thư viện ngoài. Dùng `effect` để set signal khác dễ gây vòng cập nhật khó lần.' }],
    },
    {
      lecture: 'HttpClient, interceptor gắn token và xử lý lỗi', daysAgo: 5,
      text: 'Interceptor gắn token của em bị lặp vô hạn khi token hết hạn: gọi API refresh cũng đi qua interceptor rồi lại bị 401. Có cách nào bỏ qua interceptor cho riêng request refresh không ạ?',
      replies: [],
    },
    {
      lecture: 'RxJS trong Angular: debounceTime, switchMap cho ô tìm kiếm', daysAgo: 4,
      text: 'Ô tìm kiếm dùng `mergeMap` thay cho `switchMap` thì có sao không ạ? Em thử thấy vẫn chạy.',
      replies: [{ who: 'peer', gapMin: 70, text: 'Gõ nhanh là thấy khác: `mergeMap` giữ mọi request, kết quả của từ khoá cũ có thể về sau và đè lên kết quả mới.' }],
    },
  ],
};

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Không chạy seed demo trên production');
  const email = process.argv[2] ?? process.env.SEED_SHOWCASE_OWNER;
  if (!email) throw new Error('Cần email giảng viên: pnpm seed:qa <email> (hoặc SEED_SHOWCASE_OWNER)');
  const prisma = new PrismaClient();
  try {
    const teacher = await prisma.user.findUniqueOrThrow({ where: { email }, select: { id: true } });
    const now = Date.now();
    let created = 0;
    let skipped = 0;
    type Job = { courseId: string; itemId: string; asker: string; peer: string; i: number; q: Q };
    const jobs: Job[] = [];
    for (const [title, qs] of Object.entries(BANK)) {
      const course = await prisma.course.findFirst({ where: { instructorId: teacher.id, title, status: 'published' }, select: { id: true } });
      if (!course) { console.log(`- bỏ qua "${title}": không có khoá published của giảng viên này`); continue; }
      // Chỉ học viên seed: seed:demo:clean xoá user → câu hỏi/trả lời cascade theo.
      const learners = (await prisma.enrollment.findMany({
        where: { courseId: course.id, user: { OR: [{ email: { endsWith: '@skillpath.test' } }, { email: { endsWith: '@learners.aolumi.test' } }] } },
        select: { userId: true }, orderBy: { userId: 'asc' }, take: 2 * qs.length,
      })).map((e) => e.userId);
      if (learners.length < 2 * qs.length) throw new Error(`"${title}" chỉ có ${learners.length} học viên seed`);
      const lectures = new Map((await prisma.curriculumItem.findMany({
        where: { courseId: course.id, type: 'lecture', isPublished: true }, select: { id: true, title: true },
      })).map((i) => [i.title, i.id]));
      for (const [i, q] of qs.entries()) {
        const itemId = lectures.get(q.lecture);
        if (!itemId) throw new Error(`Không thấy bài "${q.lecture}" trong "${title}"`);
        jobs.push({ courseId: course.id, itemId, asker: learners[2 * i]!, peer: learners[2 * i + 1]!, i, q });
      }
    }

    // Cũ trước, mới sau trên mọi khoá: id uuid7 tăng theo lúc ghi, danh sách giảng viên xếp theo id.
    for (const { courseId, itemId, asker, peer, i, q } of jobs.sort((a, b) => b.q.daysAgo - a.q.daysAgo)) {
      if (await prisma.courseQuestion.findFirst({ where: { courseId, body: q.text }, select: { id: true } })) { skipped++; continue; }
      const askedAt = new Date(now - q.daysAgo * DAY - (3 + i) * 60 * MIN);
      let t = askedAt.getTime();
      const answers = q.replies.map((r) => ({ ...r, userId: r.who === 'teacher' ? teacher.id : r.who === 'asker' ? asker : peer, at: new Date(Math.min((t += r.gapMin * MIN), now - MIN)) }));
      const firstTeacher = answers.find((a) => a.who === 'teacher');
      await prisma.$transaction(async (tx) => {
        const question = await tx.courseQuestion.create({
          data: { courseId, itemId, userId: asker, body: q.text, answerCount: answers.length, instructorAnsweredAt: firstTeacher?.at ?? null, createdAt: askedAt },
          select: { id: true },
        });
        const ids: { id: string; userId: string }[] = [];
        for (const a of answers) {
          const target = a.replyTo !== undefined ? ids[a.replyTo] : undefined;
          ids.push(await tx.courseAnswer.create({
            data: { questionId: question.id, userId: a.userId, body: a.text, isInstructor: a.who === 'teacher', replyToUserId: target?.userId ?? null, replyToAnswerId: target?.id ?? null, createdAt: a.at },
            select: { id: true, userId: true },
          }));
        }
      }, { timeout: 30_000, maxWait: 10_000 }); // DB ở xa: mặc định 5s không đủ
      created++;
    }
    console.log(`✓ ${created} câu hỏi${skipped ? ` (bỏ qua ${skipped} câu đã có)` : ''}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

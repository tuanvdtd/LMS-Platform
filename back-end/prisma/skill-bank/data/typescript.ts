import type { SkillSeedQuestion } from '../types.ts';

// 40 câu đầu: 13 easy · 14 medium · 13 hard; 10 câu multiple_choice.
// Mọi đáp án đã được biên dịch thử bằng TypeScript 6.0.3 (`tsc --strict`) và đối chiếu typescriptlang.org (2026-11-04).
// Vị trí đúng và độ dài đáp án rải có chủ ý (validateBank strict kiểm).
export const TYPESCRIPT: SkillSeedQuestion[] = [
  // ───── easy (13) ─────
  {
    domain: 'Types, functions & inference',
    difficulty: 'easy', type: 'single_choice',
    stem: `Với \`strict: true\`, những dòng nào bị TypeScript báo lỗi?

\`\`\`ts
const a: any = JSON.parse('"hi"');
const u: unknown = JSON.parse('"hi"');
a.toUpperCase();        // (1)
u.toUpperCase();        // (2)
const s1: string = a;   // (3)
const s2: string = u;   // (4)
\`\`\``,
    options: [
      { content: 'Chỉ dòng (2)' },
      { content: 'Dòng (2) và (4)', correct: true },
      { content: 'Dòng (1), (2) và (4)' },
      { content: 'Dòng (2), (3) và (4)' },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'easy', type: 'single_choice',
    stem: `Hàm dưới đây bị báo lỗi ở \`v.toFixed(2)\`. Yêu cầu: số thì làm tròn 2 chữ số, chuỗi thì trả nguyên. Thân hàm nào vừa hết lỗi biên dịch vừa chạy đúng với cả hai kiểu?

\`\`\`ts
function format(v: string | number): string {
  return v.toFixed(2);
}
\`\`\``,
    options: [
      { content: "`return v instanceof Number ? v.toFixed(2) : v;`" },
      { content: '`return (v as number).toFixed(2);`' },
      { content: "`return typeof v === 'number' ? v.toFixed(2) : v;`", correct: true },
      { content: '`return Number.isFinite(v) ? v.toFixed(2) : v;`' },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'easy', type: 'single_choice',
    stem: `Kết quả kiểm tra kiểu của hai lời gọi \`send\` là gì?

\`\`\`ts
type Method = 'GET' | 'POST';
function send(m: Method) {}

let a = 'GET';
const b = 'GET';
send(a);
send(b);
\`\`\``,
    options: [
      { content: '`send(a)` lỗi, `send(b)` hợp lệ', correct: true },
      { content: '`send(b)` lỗi, `send(a)` hợp lệ' },
      { content: 'Cả hai lời gọi đều lỗi' },
      { content: 'Cả hai lời gọi đều hợp lệ' },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'easy', type: 'single_choice',
    stem: `Với \`strict: true\`, đoạn code sau thế nào?

\`\`\`ts
function greet(name?: string) {
  return 'Hi ' + name.toUpperCase();
}
\`\`\``,
    options: [
      { content: 'Biên dịch được; gọi `greet()` trả về `"Hi UNDEFINED"`' },
      { content: 'Biên dịch được; `?` cho phép bỏ đối số khi gọi, trong thân hàm `name` vẫn là `string`' },
      { content: 'Lỗi biên dịch: tham số có `?` cần giá trị mặc định mới dùng được trong thân hàm' },
      { content: 'Lỗi biên dịch: `name` có kiểu `string | undefined`, không gọi thẳng `.toUpperCase()` được', correct: true },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'easy', type: 'multiple_choice',
    stem: `Những câu lệnh nào đặt trong thân hàm \`act\` biên dịch không lỗi?

\`\`\`ts
type Cat = { name: string; meow(): void };
type Dog = { name: string; bark(): void };

function act(p: Cat | Dog) {
  // ...
}
\`\`\``,
    options: [
      { content: '`console.log(p.name);`', correct: true },
      { content: '`p.meow();`' },
      { content: "`if ('meow' in p) p.meow();`", correct: true },
      { content: '`if (p.meow !== undefined) p.meow();`' },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'easy', type: 'single_choice',
    stem: `Kiểu suy ra của \`items\` là gì, và dòng thứ hai có lỗi không?

\`\`\`ts
const items = [1, 'two'];
items.push(true);
\`\`\``,
    options: [
      { content: '`[number, string]`, và `push(true)` bị báo lỗi' },
      { content: '`(string | number)[]`, và `push(true)` bị báo lỗi', correct: true },
      { content: '`any[]`, và `push(true)` hợp lệ' },
      { content: '`readonly [number, string]`, và `push` không tồn tại' },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'easy', type: 'single_choice',
    stem: `Đoạn code biên dịch không lỗi. Khi chạy, nó in ra gì?

\`\`\`ts
const n: number = JSON.parse('"5"');
console.log(typeof n, n + 1);
\`\`\``,
    options: [
      { content: '`number 6`' },
      { content: '`number 51`' },
      { content: '`string 51`', correct: true },
      { content: 'Ném `TypeError` vì giá trị không khớp kiểu `number`' },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'easy', type: 'multiple_choice',
    stem: `Những phép gán nào biên dịch không lỗi?

\`\`\`ts
type HasId = { id: number };
type HasName = { name: string };
type A = HasId | HasName;
type B = HasId & HasName;
\`\`\``,
    options: [
      { content: "`const x: B = { id: 1, email: 'a@b.c' };`" },
      { content: "`const x: A = { name: 'An' };`", correct: true },
      { content: "`const x: B = { name: 'An' };`" },
      { content: "`const x: B = { id: 1, name: 'An' };`", correct: true },
    ],
  },
  {
    domain: 'Generics & conditional types',
    difficulty: 'easy', type: 'single_choice',
    stem: `Kiểu của \`x\` là gì?

\`\`\`ts
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}
const x = first(['a', 'b']);
\`\`\``,
    options: [
      { content: '`T | undefined`' },
      { content: '`"a" | "b" | undefined`' },
      { content: '`unknown`' },
      { content: '`string | undefined`', correct: true },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'easy', type: 'multiple_choice',
    stem: `Với \`strict: true\` (không bật \`exactOptionalPropertyTypes\`), những lời gọi nào bị báo lỗi?

\`\`\`ts
interface User { id: number; name: string; email: string }
function update(id: number, patch: Partial<User>) {}
\`\`\``,
    options: [
      { content: '`update(1, {})`' },
      { content: '`update(1)`', correct: true },
      { content: "`update(1, { id: '2' })`", correct: true },
      { content: '`update(1, { email: undefined })`' },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'easy', type: 'single_choice',
    stem: 'Biết `let i = 0` đã được khai báo trước. Hàm nào dưới đây biên dịch không lỗi với kiểu trả về `never`?',
    options: [
      { content: "`(): never => { throw new Error('x'); }`", correct: true },
      { content: "`(): never => { console.error('Lỗi nghiêm trọng'); }`" },
      { content: '`(): never => { return; }`' },
      { content: '`(): never => { while (i < 3) i++; }`' },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'easy', type: 'single_choice',
    stem: "Cho `let pair: [string, number] = ['age', 30];`. Câu lệnh nào sau đó bị báo lỗi?",
    options: [
      { content: "`pair = ['x', 1];`" },
      { content: '`pair[1] = 31;`' },
      { content: "`pair = [30, 'age'];`", correct: true },
      { content: "`pair[0] = 'full name';`" },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'easy', type: 'single_choice',
    stem: 'Kiểu nào KHÔNG khai báo được bằng `interface` mà phải dùng `type`?',
    options: [
      { content: 'Kiểu hàm nhận `number` và trả về `string`' },
      { content: 'Kiểu mã định danh là `string` hoặc `number`', correct: true },
      { content: 'Kiểu có index signature `[key: string]: number`' },
      { content: 'Kiểu hàm có hai chữ ký overload' },
    ],
  },

  // ───── medium (14) ─────
  {
    domain: 'Unions & narrowing',
    difficulty: 'medium', type: 'multiple_choice',
    stem: `Những câu lệnh nào đặt trong thân hàm \`show\` biên dịch không lỗi?

\`\`\`ts
type Result =
  | { ok: true; value: number }
  | { ok: false; error: string };

function show(r: Result) {
  // ...
}
\`\`\``,
    options: [
      { content: '`console.log(r.value ?? r.error);`' },
      { content: '`if (r.ok) console.log(r.value);`', correct: true },
      { content: "`if ('value' in r) console.log(r.error);`" },
      { content: '`console.log(r.ok ? r.value : r.error);`', correct: true },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'medium', type: 'multiple_choice',
    stem: `Những phát biểu nào đúng?

\`\`\`ts
const ROLES = ['admin', 'editor', 'viewer'] as const;
type Role = (typeof ROLES)[number];
\`\`\``,
    options: [
      { content: '`Role` là `"admin" | "editor" | "viewer"`', correct: true },
      { content: "`ROLES.push('guest')` hợp lệ, vì `as const` khoá kiểu của từng phần tử" },
      { content: 'Khi chạy, `ROLES` bị đóng băng giống như khi gọi `Object.freeze`' },
      { content: 'Nếu bỏ `as const` thì `Role` chỉ còn là `string`', correct: true },
    ],
  },
  {
    domain: 'Generics & conditional types',
    difficulty: 'medium', type: 'single_choice',
    stem: `Kết quả kiểm tra kiểu là gì?

\`\`\`ts
function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { id: 1, name: 'An', active: true };
const a = pluck(user, 'name');
const b = pluck(user, 'email');
\`\`\``,
    options: [
      { content: '`a` có kiểu `string | number | boolean`; dòng của `b` báo lỗi' },
      { content: '`a` có kiểu `string`; dòng của `b` báo lỗi', correct: true },
      { content: '`a` có kiểu `string`; `b` có kiểu `undefined`' },
      { content: '`a` và `b` đều có kiểu `unknown`' },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'medium', type: 'single_choice',
    stem: `Kết quả kiểm tra kiểu của lời gọi \`parse(v)\` là gì?

\`\`\`ts
function parse(x: string): string[];
function parse(x: number): number[];
function parse(x: string | number) {
  return typeof x === 'string' ? x.split(',') : [x];
}

declare const v: string | number;
parse(v);
\`\`\``,
    options: [
      { content: 'Trả về `string[] | number[]`, gộp từ hai overload' },
      { content: 'Trả về `string[]`, vì overload đầu tiên được thử trước' },
      { content: 'Báo lỗi: không overload nào nhận `string | number`', correct: true },
      { content: 'Trả về `(string | number)[]`, theo chữ ký cài đặt' },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'medium', type: 'single_choice',
    stem: `Những dòng nào bị báo lỗi?

\`\`\`ts
type Theme = { primary: string; radius: number };

const a = { primary: '#000' } satisfies Theme; // (1)
const b = { primary: '#000' } as Theme;        // (2)
const c: Theme = { primary: '#000' };          // (3)
\`\`\``,
    options: [
      { content: 'Chỉ (3)' },
      { content: 'Cả (1), (2) và (3)' },
      { content: 'Chỉ (1) và (2)' },
      { content: 'Chỉ (1) và (3)', correct: true },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'medium', type: 'single_choice',
    stem: `Với \`strict: true\`, kết quả biên dịch là gì?

\`\`\`ts
function size(x: string[] | string | null) {
  if (typeof x === 'object') {
    return x.length;
  }
  return x.length;
}
\`\`\``,
    options: [
      { content: 'Không lỗi: hai nhánh đã tách riêng mảng và chuỗi' },
      { content: 'Lỗi ở `return` thứ nhất: `x` có thể là `null`', correct: true },
      { content: 'Lỗi ở `return` thứ hai: `x` có thể là `null`' },
      { content: 'Lỗi ở cả hai `return`: `x` có thể là `null`' },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'medium', type: 'single_choice',
    stem: `Với \`strict: true\` (\`input\` là \`string\`), kết quả biên dịch là gì?

\`\`\`ts
try {
  JSON.parse(input);
} catch (e) {
  console.log(e.message);
}
\`\`\``,
    options: [
      { content: 'Lỗi: `e` có kiểu `unknown`, phải thu hẹp trước khi dùng', correct: true },
      { content: 'Không lỗi: biến của `catch` có kiểu `Error`' },
      { content: 'Không lỗi: biến của `catch` có kiểu `any`' },
      { content: 'Lỗi: phải viết `catch (e: Error)` mới đọc được `message`' },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'medium', type: 'multiple_choice',
    stem: 'Những phát biểu nào đúng khi so sánh `interface` và `type`?',
    options: [
      { content: '`type` tạo được kiểu đệ quy (như cây), còn `interface` thì không' },
      { content: 'Class có thể `implements` một `type` mô tả object', correct: true },
      { content: "Với `User` có `id: number`, `type X = User & { id: string }` không báo lỗi, `X['id']` là `never`", correct: true },
      { content: '`interface` có thể `extends` một `type` là union của các object' },
    ],
  },
  {
    domain: 'Utility & mapped types',
    difficulty: 'medium', type: 'single_choice',
    stem: `Những dòng nào bị báo lỗi?

\`\`\`ts
type Cfg = Readonly<{
  name: string;
  tags: string[];
  db: { host: string };
}>;
declare const c: Cfg;

c.name = 'x';       // (1)
c.tags.push('y');   // (2)
c.db.host = 'z';    // (3)
\`\`\``,
    options: [
      { content: 'Cả (1), (2) và (3)' },
      { content: 'Chỉ (1) và (3)' },
      { content: 'Chỉ (1)', correct: true },
      { content: 'Chỉ (1) và (2)' },
    ],
  },
  {
    domain: 'Utility & mapped types',
    difficulty: 'medium', type: 'single_choice',
    stem: `Với \`strict: true\` (không bật \`noUncheckedIndexedAccess\`), kết quả là gì?

\`\`\`ts
const stock: Record<string, number> = { apple: 3 };
const n = stock.banana;
console.log(n.toFixed(1));
\`\`\``,
    options: [
      { content: 'Lỗi biên dịch: `banana` không phải khoá có trong `stock`' },
      { content: 'Lỗi biên dịch: `n` có thể là `undefined`' },
      { content: 'Biên dịch được; khi chạy ném `TypeError`', correct: true },
      { content: 'Biên dịch được; khi chạy in ra `NaN`' },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'medium', type: 'single_choice',
    stem: `Những phép gán nào bị báo lỗi?

\`\`\`ts
type Cb = (item: string, index: number) => void;

const a: Cb = (item) => console.log(item);                        // (1)
const b: Cb = (item: string, index: number, arr: string[]) => {}; // (2)
const c: Cb = (item) => item.length;                              // (3)
\`\`\``,
    options: [
      { content: 'Chỉ (2)', correct: true },
      { content: 'Chỉ (2) và (3)' },
      { content: 'Chỉ (1) và (2)' },
      { content: 'Chỉ (3)' },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'medium', type: 'single_choice',
    stem: `Kết quả biên dịch là gì?

\`\`\`ts
type Status = 'idle' | 'loading' | 'done';

function text(s: Status): string {
  switch (s) {
    case 'idle': return 'Chờ';
    case 'loading': return 'Đang tải';
    default: {
      const check: never = s;
      return check;
    }
  }
}
\`\`\``,
    options: [
      { content: 'Không lỗi; TypeScript bỏ qua nhánh `default` vì `s` đã được thu hẹp hết' },
      { content: 'Lỗi tại `const check: never = s`: `"done"` không gán được cho `never`', correct: true },
      { content: 'Lỗi tại `return check`: `never` không gán được cho `string`' },
      { content: "Lỗi ở chữ ký hàm: thiếu `return` cho trường hợp `'done'`" },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'medium', type: 'single_choice',
    stem: `Với \`strict: true\`, kết quả biên dịch là gì?

\`\`\`ts
const user = { name: 'An', age: 20 };
Object.keys(user).forEach((k) => {
  console.log(user[k]);
});
\`\`\``,
    options: [
      { content: 'Không lỗi: `k` có kiểu `"name" | "age"`' },
      { content: 'Không lỗi: `user[k]` có kiểu `string | number`' },
      { content: 'Lỗi: `Object.keys` yêu cầu đối số kiểu `Record<string, unknown>`' },
      { content: 'Lỗi: `k` có kiểu `string`, không phải `keyof typeof user`', correct: true },
    ],
  },
  {
    domain: 'Generics & conditional types',
    difficulty: 'medium', type: 'single_choice',
    stem: `Kết quả biên dịch là gì?

\`\`\`ts
function padTo<T extends { length: number }>(value: T, size: number): T {
  if (value.length >= size) return value;
  return { length: size };
}
\`\`\``,
    options: [
      { content: 'Không lỗi, vì object `{ length: size }` thoả mãn ràng buộc `{ length: number }`' },
      { content: 'Lỗi ở `value.length`: không đọc được thuộc tính của tham số generic' },
      { content: 'Lỗi ở `return { length: size }`: `T` do nơi gọi quyết định, ví dụ `string`', correct: true },
      { content: 'Không lỗi, nhưng kiểu trả về bị nới thành `{ length: number }`' },
    ],
  },

  // ───── hard (13) ─────
  {
    domain: 'Generics & conditional types',
    difficulty: 'hard', type: 'multiple_choice',
    stem: `Những phát biểu nào đúng?

\`\`\`ts
type ToArray<T> = T extends unknown ? T[] : never;
type ToArrayND<T> = [T] extends [unknown] ? T[] : never;
\`\`\``,
    options: [
      { content: '`ToArray<string | number>` là `string[] | number[]`', correct: true },
      { content: '`ToArrayND<string | number>` là `string[] | number[]`' },
      { content: '`ToArray<boolean>` là `boolean[]`' },
      { content: '`ToArray<never>` là `never`', correct: true },
    ],
  },
  {
    domain: 'Generics & conditional types',
    difficulty: 'hard', type: 'single_choice',
    stem: `\`R\` là kiểu gì?

\`\`\`ts
type Ret<F> = F extends (...args: any[]) => infer R ? R : never;

declare function load(id: number): Promise<string>;
declare function load(ids: number[]): Promise<string[]>;

type R = Awaited<Ret<typeof load>>;
\`\`\``,
    options: [
      { content: '`string`' },
      { content: '`string[]`', correct: true },
      { content: '`string | string[]`' },
      { content: '`never`' },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'hard', type: 'multiple_choice',
    stem: `Những lời gọi nào bị báo lỗi?

\`\`\`ts
interface Point { x: number; y: number }
function draw(p: Point) {}
const extra = { x: 1, y: 2, z: 3 };
\`\`\``,
    options: [
      { content: '`draw({ x: 1, y: 2, z: 3 })`', correct: true },
      { content: '`draw({ ...extra })`' },
      { content: '`draw({ x: 1, y: 2, z: 3 } as Point)`' },
      { content: '`draw({ ...extra, w: 4 })`', correct: true },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'hard', type: 'single_choice',
    stem: `Với \`strict: true\` (có \`strictFunctionTypes\`), những dòng nào bị báo lỗi?

\`\`\`ts
type Animal = { name: string };
type Dog = Animal & { bark(): void };

interface A { handle(a: Animal): void }
interface B { handle: (a: Animal) => void }
const onlyDogs = (d: Dog) => d.bark();

const a: A = { handle: onlyDogs }; // (1)
const b: B = { handle: onlyDogs }; // (2)
\`\`\``,
    options: [
      { content: 'Cả (1) và (2)' },
      { content: 'Chỉ (1)' },
      { content: 'Không dòng nào' },
      { content: 'Chỉ (2)', correct: true },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'hard', type: 'single_choice',
    stem: `\`K1\` và \`K2\` là kiểu gì?

\`\`\`ts
type A = { id: number; name: string };
type B = { id: number; price: number };
type K1 = keyof (A | B);
type K2 = keyof (A & B);
\`\`\``,
    options: [
      { content: '`K1` là `"id"`, `K2` là `"id" | "name" | "price"`', correct: true },
      { content: '`K1` là `"id" | "name" | "price"`, `K2` là `"id"`' },
      { content: 'Cả hai đều là `"id" | "name" | "price"`' },
      { content: 'Cả hai đều là `"id"`' },
    ],
  },
  {
    domain: 'Unions & narrowing',
    difficulty: 'hard', type: 'single_choice',
    stem: `Với \`strict: true\`, những dòng nào bị báo lỗi?

\`\`\`ts
function track(user: { email?: string }, ids: number[]) {
  const email = user.email;
  if (!user.email || !email) return;
  ids.forEach(() => {
    console.log(user.email.length); // (1)
    console.log(email.length);      // (2)
  });
}
\`\`\``,
    options: [
      { content: 'Cả (1) và (2)' },
      { content: 'Không dòng nào' },
      { content: 'Chỉ (1)', correct: true },
      { content: 'Chỉ (2)' },
    ],
  },
  {
    domain: 'Utility & mapped types',
    difficulty: 'hard', type: 'single_choice',
    stem: `\`P\` và \`K\` là kiểu gì?

\`\`\`ts
type Route = { path: string; auth: boolean };

const routes = {
  home: { path: '/', auth: false },
  admin: { path: '/admin', auth: true },
} as const satisfies Record<string, Route>;

type P = typeof routes.admin.path;
type K = keyof typeof routes;
\`\`\``,
    options: [
      { content: '`P` là `string`, `K` là `string`' },
      { content: '`P` là `"/admin"`, `K` là `"home" | "admin"`', correct: true },
      { content: '`P` là `"/admin"`, `K` là `string`' },
      { content: '`P` là `string`, `K` là `"home" | "admin"`' },
    ],
  },
  {
    domain: 'Utility & mapped types',
    difficulty: 'hard', type: 'single_choice',
    stem: `Với \`strict: true\`, \`M\` tương đương kiểu nào?

\`\`\`ts
type Src = { readonly id: number; name?: string };
type M = { -readonly [K in keyof Src]-?: Src[K] };
\`\`\``,
    options: [
      { content: '`{ id: number; name: string }`', correct: true },
      { content: '`{ id: number; name: string | undefined }`' },
      { content: '`{ readonly id: number; name: string }`' },
      { content: '`{ id: number; name?: string }`' },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'hard', type: 'multiple_choice',
    stem: 'Những phát biểu nào đúng về việc gộp khai báo (declaration merging) của `interface`?',
    options: [
      { content: '`interface Box` gộp được với một `type Box` cùng tên trong cùng phạm vi' },
      { content: 'Hai khai báo cùng có thuộc tính `width` nhưng khác kiểu thì báo lỗi', correct: true },
      { content: 'Phương thức trùng tên được gộp thành overload, nhóm của khai báo viết sau đứng trước', correct: true },
      { content: 'Trong file module, khai báo `interface Window { v: string }` thì mở rộng được `Window` toàn cục' },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'hard', type: 'single_choice',
    stem: `Những dòng nào bị báo lỗi?

\`\`\`ts
interface IUser { name: string }
type TUser = { name: string };
declare const i: IUser;
declare const t: TUser;

const r1: Record<string, string> = i; // (1)
const r2: Record<string, string> = t; // (2)
\`\`\``,
    options: [
      { content: 'Cả (1) và (2)' },
      { content: 'Chỉ (2)' },
      { content: 'Chỉ (1)', correct: true },
      { content: 'Không dòng nào' },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'hard', type: 'single_choice',
    stem: `Với \`strict: true\`, những dòng nào bị báo lỗi?

\`\`\`ts
type P = { readonly x: number };
type M = { x: number };
declare const p: P;
declare const ro: readonly number[];
declare const rw: number[];

const m: M = p;                     // (1)
const arr: number[] = ro;           // (2)
const back: readonly number[] = rw; // (3)
\`\`\``,
    options: [
      { content: 'Chỉ (1) và (2)' },
      { content: 'Chỉ (1)' },
      { content: 'Chỉ (3)' },
      { content: 'Chỉ (2)', correct: true },
    ],
  },
  {
    domain: 'Types, functions & inference',
    difficulty: 'hard', type: 'single_choice',
    stem: `Với \`strict: true\`, kết quả là gì?

\`\`\`ts
const nums: number[] = [1, 2];
const xs: (number | string)[] = nums;
xs.push('3');
console.log(nums.length, typeof nums[2]);
\`\`\``,
    options: [
      { content: 'Biên dịch được; in ra `3 string`', correct: true },
      { content: 'Biên dịch được; in ra `2 undefined`' },
      { content: 'Lỗi biên dịch ở dòng khai báo `xs`' },
      { content: "Lỗi biên dịch ở `xs.push('3')`" },
    ],
  },
  {
    domain: 'Object types & compatibility',
    difficulty: 'hard', type: 'multiple_choice',
    stem: `Với \`strict: true\`, những phát biểu nào đúng?

\`\`\`ts
class A { x = 1 }
class B { x = 2 }
class P { private x = 1 }
class Q { private x = 1 }
\`\`\``,
    options: [
      { content: '`const b: B = new A();` biên dịch được', correct: true },
      { content: '`const q: Q = new P();` biên dịch được' },
      { content: '`const a: A = { x: 5 };` biên dịch được', correct: true },
      { content: 'Sau `const a: A = { x: 5 };`, biểu thức `a instanceof A` là `true`' },
    ],
  },
  // Bổ sung 20 câu
  {
    seedId: "314fc022-52b3-453d-9651-0068227219a0",
    domain: "Generics & conditional types",
    difficulty: "easy", type: "single_choice",
    stem: "Với `type Box<T> = { items: T[] }`, giá trị nào gán được cho biến kiểu `Box<number>` trong TypeScript strict?",
    options: [
      { content: "`{items:[\"3\"]}`" },
      { content: "`{items:[3]}`", correct: true },
      { content: "`[{items:3}]`" },
      { content: "`{items:3}`" },
    ],
  },
  {
    seedId: "9aa0e431-7f5d-4718-b182-c88b188350ae",
    domain: "Utility & mapped types",
    difficulty: "easy", type: "multiple_choice",
    stem: "Cho `type T={a:number;b:string}`. Chọn các giá trị thuộc `Partial<T>`.",
    options: [
      { content: "`{a:\"1\"}`" },
      { content: "`{b:42}`" },
      { content: "`{b:\"ok\"}`", correct: true },
      { content: "`{}`", correct: true },
    ],
  },
  {
    seedId: "4690f495-fcd5-46ca-b400-671c03617bbc",
    domain: "Unions & narrowing",
    difficulty: "easy", type: "single_choice",
    stem: "Bật `strict`. Biến `x: string | null` cần trở thành chuỗi rỗng nếu là `null`. Dùng gì?",
    options: [
      { content: "`x as string`" },
      { content: "`String(x)`" },
      { content: "`x ?? \"\"`", correct: true },
      { content: "`x!`" },
    ],
  },
  {
    seedId: "64f55e14-c17d-48ee-ac77-864303b2ce74",
    domain: "Types, functions & inference",
    difficulty: "easy", type: "single_choice",
    stem: "Muốn `sum(1,2,3)` và `sum()` đều hợp lệ nhưng `sum(\"3\")` báo lỗi. Chọn danh sách tham số.",
    options: [
      { content: "`(...ns:number[])`", correct: true },
      { content: "`(ns:number[])`" },
      { content: "`(n:number,...ns:number[])`" },
      { content: "`(...ns:string[])`" },
    ],
  },
  {
    seedId: "ad78e71f-e7ba-45c9-9b5b-c4787706eba2",
    domain: "Utility & mapped types",
    difficulty: "easy", type: "single_choice",
    stem: "`type T=Pick<{x:number;y:string},\"y\">`. Giá trị phù hợp là gì?",
    options: [
      { content: "`{x:1}`" },
      { content: "`{x:1,y:2}`" },
      { content: "`\"y\"`" },
      { content: "`{y:\"hi\"}`", correct: true },
    ],
  },
  {
    seedId: "f49cf339-08a7-44b1-b2fc-12cc70f2673b",
    domain: "Generics & conditional types",
    difficulty: "easy", type: "multiple_choice",
    stem: "Chọn các giá trị trả về hợp lệ trong `async function load():Promise<number>`.",
    options: [
      { content: "`[42]`" },
      { content: "`42`", correct: true },
      { content: "`\"42\"`" },
      { content: "`Promise.resolve(42)`", correct: true },
    ],
  },
  {
    seedId: "22ec6698-5022-4b02-b56b-e36aece4f35d",
    domain: "Utility & mapped types",
    difficulty: "easy", type: "single_choice",
    stem: "`const xs: readonly string[]=[\"a\"]`. Biểu thức nào bị từ chối?",
    options: [
      { content: "`xs.pop()`", correct: true },
      { content: "`xs.concat(\"b\")`" },
      { content: "`xs.map(x=>x)`" },
      { content: "`xs.slice()`" },
    ],
  },
  {
    seedId: "0b1909bc-ea6a-4439-9c94-4797fd4cd141",
    domain: "Generics & conditional types",
    difficulty: "medium", type: "single_choice",
    stem: "`type R=Awaited<Promise<Promise<number> | string>>`. R là kiểu gì?",
    options: [
      { content: "`number | string`", correct: true },
      { content: "`Promise<number> | string`" },
      { content: "`never`" },
      { content: "`Promise<number | string>`" },
    ],
  },
  {
    seedId: "e5a81224-d0d4-45ad-963f-a67b2b73bf0b",
    domain: "Utility & mapped types",
    difficulty: "medium", type: "multiple_choice",
    stem: "`type T=Record<\"vi\" | \"en\",string>`. Chọn các phép gán hợp lệ vào biến kiểu `T`.",
    options: [
      { content: "`{vi:1,en:2}`" },
      { content: "`{en:\"Hi\"}`" },
      { content: "`{vi:\"A\", en:\"B\"}`", correct: true },
      { content: "`{vi:\"\", en:\"\"}`", correct: true },
    ],
  },
  {
    seedId: "77136c99-65e0-4ae9-8400-bba9245b0744",
    domain: "Object types & compatibility",
    difficulty: "medium", type: "single_choice",
    stem: "Bật `strict` và `exactOptionalPropertyTypes`. Với `let a:{x?:number}={}`, thao tác nào báo lỗi?",
    options: [
      { content: "`a.x=a.x ?? 0`" },
      { content: "`delete a.x`" },
      { content: "`a.x=1`" },
      { content: "`a.x=undefined`", correct: true },
    ],
  },
  {
    seedId: "defa11b2-ffab-46ce-b983-a24bc15fbe1e",
    domain: "Generics & conditional types",
    difficulty: "medium", type: "single_choice",
    stem: "Cho `function wrap<T>(x:T){return {x}}`. Kiểu suy ra của `wrap(\"ok\")` là gì?",
    options: [
      { content: "`{readonly x:\"ok\"}`" },
      { content: "`{x:\"ok\"}`" },
      { content: "`{x:unknown}`" },
      { content: "`{x:string}`", correct: true },
    ],
  },
  {
    seedId: "768cd0fb-f9ee-49a2-86df-cd27a734f111",
    domain: "Utility & mapped types",
    difficulty: "medium", type: "single_choice",
    stem: "`type E=Exclude<\"a\" | \"ab\" | \"b\", \"a\" | \"b\">`. Kiểu nào còn lại?",
    options: [
      { content: "`never`" },
      { content: "`\"ab\"`", correct: true },
      { content: "`\"a\" | \"b\"`" },
      { content: "`string`" },
    ],
  },
  {
    seedId: "43aa09d2-30ff-430a-84fd-ac3ec596227c",
    domain: "Utility & mapped types",
    difficulty: "medium", type: "single_choice",
    stem: "`const fn=(a:number,b=\"x\")=>a+b`. Bật `strict`. Kiểu `Parameters<typeof fn>` tương đương gì?",
    options: [
      { content: "`[number,string?]`", correct: true },
      { content: "`(number | string)[]`" },
      { content: "`[number,undefined]`" },
      { content: "`[number,string]`" },
    ],
  },
  {
    seedId: "a0c6297a-7126-4c3b-b45e-38bd7ff1ffd6",
    domain: "Utility & mapped types",
    difficulty: "hard", type: "single_choice",
    stem: "`type U={k:\"a\";a:1} | {k:\"b\";b:2}; type R=Omit<U,\"k\">`. `keyof R` là gì?",
    options: [
      { content: "`\"a\" | \"b\"`" },
      { content: "`string | number | symbol`" },
      { content: "`never`", correct: true },
      { content: "`\"k\"`" },
    ],
  },
  {
    seedId: "ec1309e0-db51-415e-8afd-56e211c6da05",
    domain: "Generics & conditional types",
    difficulty: "hard", type: "multiple_choice",
    stem: "`type F<T>=T extends never ? 1 : 2; type G<T>=[T] extends [never]?1:2`. Chọn các cặp đúng.",
    options: [
      { content: "`F<never>` là `never`", correct: true },
      { content: "`G<never>` là `1`", correct: true },
      { content: "`G<string>` là `never`" },
      { content: "`F<unknown>` là `1`" },
    ],
  },
  {
    seedId: "fde6c0f5-050d-4c1a-a4a7-6d4340913337",
    domain: "Unions & narrowing",
    difficulty: "hard", type: "single_choice",
    stem: "Bật `strict`. `type T=({kind:\"a\"} & {kind:\"b\"})`. `keyof T` là gì?",
    options: [
      { content: "`\"kind\"`" },
      { content: "`\"kind\" | number | symbol`" },
      { content: "`never`" },
      { content: "`string | number | symbol`", correct: true },
    ],
  },
  {
    seedId: "aabeaa00-1a75-4760-a591-827de37cc605",
    domain: "Types, functions & inference",
    difficulty: "hard", type: "single_choice",
    stem: "`type T=[1,2?,3?][\"length\"]; type S=Exclude<number,T>`. Cặp kiểu nào đúng?",
    options: [
      { content: "`1 | 2 | 3`, `number`", correct: true },
      { content: "`number`, `never`" },
      { content: "`0 | 1 | 2 | 3`, `number`" },
      { content: "`1 | 2 | 3`, `never`" },
    ],
  },
  {
    seedId: "c6dbbf7b-74f5-4ee4-87ef-cc378bba6df6",
    domain: "Generics & conditional types",
    difficulty: "hard", type: "single_choice",
    stem: "Bật `strict`. Với `function put<K extends \"a\" | \"b\">(x:{a:number;b:string},k:K,v:typeof x[K]){x[k]=v}`, gọi `put({a:1,b:\"\"}, \"a\" as \"a\" | \"b\", \"hi\")` thì sao?",
    options: [
      { content: "Lỗi vì `v` được suy ra là `never`" },
      { content: "Biên dịch được, ghi chuỗi vào `a`", correct: true },
      { content: "Lỗi ở thân hàm vì `x[k]` chỉ đọc" },
      { content: "Lỗi vì `k` được thu hẹp thành `\"a\"`" },
    ],
  },
  {
    seedId: "9afe8a48-01dc-4ecd-8d57-68cf3275ff34",
    domain: "Utility & mapped types",
    difficulty: "hard", type: "multiple_choice",
    stem: "`type T={ [k:string]: boolean }; type A=keyof T; type B=keyof Record<string,boolean>`. Chọn các phép gán hợp lệ.",
    options: [
      { content: "`const y:B=\"a\"`", correct: true },
      { content: "`const z:B=42`" },
      { content: "`const x:A=42`", correct: true },
      { content: "`const w:A=Symbol(\"a\")`" },
    ],
  },
  {
    seedId: "cc4dfec0-36df-444d-905d-dc44985218cc",
    domain: "Utility & mapped types",
    difficulty: "hard", type: "single_choice",
    stem: "`type U={t:\"a\";n:1} | {t:\"b\";n:2}; type M={[P in U as P[\"t\"]]:P[\"n\"]}`. `M[\"a\"]` là kiểu nào?",
    options: [
      { content: "`1 | 2`" },
      { content: "`\"a\"`" },
      { content: "`{t:\"a\";n:1}`" },
      { content: "`1`", correct: true },
    ],
  },
];

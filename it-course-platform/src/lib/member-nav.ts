// Quy tắc điều hướng của khung học viên. File thuần, không import alias → test bằng node:test.
const under = (path: string, prefix: string) => path === prefix || path.startsWith(prefix + '/');

// '/' phải khớp chính xác; '/home' là đích rewrite của '/' khi đã đăng nhập.
export function isNavActive(path: string, to: string): boolean {
  if (to === '/') return path === '/' || path === '/home';
  if (to === '/courses') return ['/courses', '/course', '/topic', '/search'].some((p) => under(path, p));
  return under(path, to);
}

// Đáy màn hình của các trang này đã có thanh mua, ô soạn tin hoặc bài làm.
const NO_TABS = [/^\/course\//, /^\/cart$/, /^\/checkout\//, /^\/messages\/./, /^\/skills\/./];
export const hasBottomTabs = (path: string): boolean => !NO_TABS.some((r) => r.test(path));

// Cuộn xuống thì giấu thanh trên, cuộn lên thì hiện lại. Nhích dưới 8px giữ nguyên để thanh không giật.
export function nextBarHidden(hidden: boolean, y: number, lastY: number): boolean {
  if (y < 80) return false;
  if (Math.abs(y - lastY) < 8) return hidden;
  return y > lastY;
}

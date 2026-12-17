// Bài mở khi bấm "Tiếp tục học": bài mở gần nhất nếu chưa xong → bài chưa xong kế sau nó → bài đầu chưa xong.
// Đã xong hết thì về bài mở gần nhất. `items` theo thứ tự mục lục.
export function resumeItem<T extends { id: string }>(items: T[], lastItemId: string | null, isDone: (id: string) => boolean): T | null {
  const last = items.findIndex((i) => i.id === lastItemId);
  const todo = (i: T) => !isDone(i.id);
  return items.slice(Math.max(last, 0)).find(todo) ?? items.find(todo) ?? items[Math.max(last, 0)] ?? null;
}

'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LoaderCircle, Search, X } from 'lucide-react';
import { rememberPostsQuery } from '@/components/post/back-to-posts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const DEBOUNCE_MS = 300;

// Từ khoá nằm trên URL (?q=). Dùng replace để mỗi lần gõ không thêm một mục vào lịch sử trình duyệt.
export function PostSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = (params.get('q') ?? '').trim();
  const [text, setText] = useState(urlQ);
  const [pending, startTransition] = useTransition();
  const timer = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  function cancel() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }

  function search(value: string) {
    cancel();
    const q = value.trim();
    const next = new URLSearchParams(window.location.search);
    if (q === (next.get('q') ?? '').trim() && !pending) return;
    if (q) next.set('q', q);
    else next.delete('q');
    next.delete('page');
    startTransition(() => router.replace(next.size > 0 ? `/blog?${next}` : '/blog', { scroll: false }));
  }

  function change(value: string) {
    setText(value);
    cancel();
    timer.current = window.setTimeout(() => search(value), DEBOUNCE_MS);
  }

  useEffect(() => cancel, []);
  useEffect(() => rememberPostsQuery(params.toString()), [params]);

  // URL đổi từ nơi khác (Bỏ lọc, nút lùi) → ô tìm theo URL. Đang gõ hoặc đang chờ kết quả của chính ô này → giữ chữ người dùng.
  useEffect(() => {
    if (pending || timer.current !== null) return;
    setText((t) => (t.trim() === urlQ ? t : urlQ));
  }, [urlQ, pending]);

  return (
    <form
      action="/blog"
      role="search"
      className="relative min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        search(text);
      }}
    >
      {pending ? (
        <LoaderCircle className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden />
      ) : (
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      )}
      <Input
        ref={input}
        name="q"
        value={text}
        onChange={(e) => change(e.target.value)}
        placeholder="Tìm bài viết, chủ đề"
        aria-label="Tìm bài viết theo tiêu đề, tóm tắt hoặc chủ đề"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        className="px-9 max-sm:h-11"
      />
      {text && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Xoá từ khoá"
          className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground active:not-aria-[haspopup]:-translate-y-1/2"
          onClick={() => {
            setText('');
            search('');
            input.current?.focus();
          }}
        >
          <X />
        </Button>
      )}
    </form>
  );
}

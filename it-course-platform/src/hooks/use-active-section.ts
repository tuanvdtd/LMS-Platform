'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Mục đang xem là mục cuối cùng đã chạm vạch 35% chiều cao màn hình; tới đáy trang thì là mục cuối.
// select: gọi khi bấm vào mục. Mục ngắn nhảy lên đầu trang thì mục sau cũng chạm vạch, nên bỏ qua lần cuộn do cú bấm đó.
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | undefined>(ids[0]);
  const key = ids.join(',');
  const jumped = useRef(false);

  const select = useCallback((id: string) => {
    jumped.current = true;
    setActive(id);
  }, []);

  useEffect(() => {
    const all = key.split(',');
    const onScroll = () => {
      if (jumped.current) {
        jumped.current = false;
        return;
      }
      const line = window.innerHeight * 0.35;
      const passed = all.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atBottom ? all.at(-1) : (passed.at(-1) ?? all[0]));
    };
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (all.includes(id)) setActive(id);
      else onScroll();
    };
    const first = requestAnimationFrame(onHash);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onHash);
    };
  }, [key]);

  return { active, select };
}

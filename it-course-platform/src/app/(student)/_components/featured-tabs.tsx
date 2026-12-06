'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ChevronRight, RotateCw, WifiOff } from 'lucide-react';
import { CatalogCourseCard, COURSE_GRID } from '@/components/shared/catalog-course-card';
import { CourseCardSkeleton } from '@/components/skeletons/course-card-skeleton';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { listPopularCourses } from '@/lib/api/catalog-client';
import type { CourseCard } from '@/types/catalog';
import { CategoryIcon } from './category-icon';

const ALL = 'all';
type TabState = CourseCard[] | 'loading' | 'error';

// Khoá nổi bật ở trang chủ khách, cũng là chỗ chọn lĩnh vực. Tab "Tất cả" có sẵn từ server; tab danh mục tải khi bấm,
// nhớ kết quả. Dưới sm chỉ hiện 4 khoá cho trang mobile khỏi dài, phần còn lại ở "Xem tất cả".
export function FeaturedTabs({ initial, categories }: { initial: CourseCard[] | null; categories: { slug: string; name: string }[] }) {
  const [tab, setTab] = useState(ALL);
  const [byTab, setByTab] = useState<Record<string, TabState>>({ [ALL]: initial ?? 'loading' });

  // Trang tĩnh có thể được dựng đúng lúc BE tắt (initial = null) và giữ bản lỗi tới lần revalidate sau
  // → gọi lại BE từ trình duyệt thay vì hiện lỗi ngay.
  useEffect(() => {
    if (initial) return;
    listPopularCourses().then(
      (d) => setByTab((m) => ({ ...m, [ALL]: d.items })),
      () => setByTab((m) => ({ ...m, [ALL]: 'error' })),
    );
  }, [initial]);

  function load(slug: string) {
    setByTab((m) => ({ ...m, [slug]: 'loading' }));
    listPopularCourses(slug === ALL ? undefined : slug).then(
      (d) => setByTab((m) => ({ ...m, [slug]: d.items })),
      () => setByTab((m) => ({ ...m, [slug]: 'error' })),
    );
  }

  function select(value: string) {
    setTab(value);
    if (!byTab[value]) load(value);
  }

  const state = byTab[tab] ?? 'loading';

  return (
    <section aria-labelledby="guest-featured" className="bg-background">
      <div className="mx-auto w-full max-w-screen-xl px-4 py-16 lg:py-24">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 id="guest-featured" className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">Khoá học nổi bật</h2>
            <p className="mt-2 text-pretty text-secondary-foreground">Khoá được ghi danh nhiều nhất, chọn theo lĩnh vực bạn quan tâm.</p>
          </div>
          <Link href="/courses?sort=popular" className="flex min-h-6 shrink-0 items-center gap-1 py-1 text-sm font-medium text-primary hover:underline">
            Xem tất cả <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        <Tabs value={tab} onValueChange={(v) => select(String(v))}>
          {/* pb-1.5: gạch chân tab line nằm -5px dưới list; thiếu chỗ thì khung overflow-x-auto hiện thanh cuộn dọc */}
          <div className="-mx-4 mb-2.5 overflow-x-auto overflow-y-hidden px-4 pb-1.5">
            <TabsList variant="line">
              <TabsTrigger value={ALL}>Tất cả</TabsTrigger>
              {categories.map((c) => (
                <TabsTrigger key={c.slug} value={c.slug}>
                  <CategoryIcon slug={c.slug} className="size-4" />
                  {c.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* Một panel cho tab đang chọn → aria-controls của tab trỏ đúng vùng lưới. */}
          <TabsContent value={tab} className="text-base">
            {state === 'loading' ? (
              <div className={COURSE_GRID} role="status" aria-busy="true" aria-label="Đang tải">
                {Array.from({ length: 4 }, (_, i) => <CourseCardSkeleton key={i} />)}
              </div>
            ) : state === 'error' ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border px-6 py-12 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-secondary"><WifiOff className="size-5 text-muted-foreground" aria-hidden /></span>
                <p className="font-semibold">Không tải được khoá học</p>
                <p className="max-w-sm text-sm text-muted-foreground">Kết nối tới máy chủ gặp sự cố. Bấm thử lại, hoặc quay lại sau ít phút.</p>
                <Button variant="outline" onClick={() => load(tab)}><RotateCw data-icon="inline-start" />Thử lại</Button>
              </div>
            ) : state.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-secondary"><BookOpen className="size-5 text-muted-foreground" aria-hidden /></span>
                <p className="font-semibold">Chưa có khoá nổi bật</p>
                <p className="max-w-sm text-sm text-muted-foreground">Các khoá mới đang chờ kiểm duyệt. Bạn vẫn có thể xem toàn bộ danh mục.</p>
                <Link href="/courses" className={buttonVariants({ variant: 'outline' })}>Xem tất cả khoá học</Link>
              </div>
            ) : (
              <div className={COURSE_GRID}>
                {state.map((c, i) => (
                  <div key={c.id} className={i < 4 ? 'contents' : 'hidden sm:contents'}>
                    <CatalogCourseCard course={c} />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

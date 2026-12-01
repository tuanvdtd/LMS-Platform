'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { EnrollmentCard } from '@/components/shared/enrollment-card';
import { EnrollmentListSkeleton } from '@/components/skeletons/enrollment-skeleton';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getMyEnrollments } from '@/lib/api/checkout';
import type { MyEnrollment } from '@/types/checkout';

const GRID = 'grid grid-cols-1 gap-4 lg:grid-cols-2';

export default function MyLearningView() {
  const [items, setItems] = useState<MyEnrollment[] | null>(null);

  const [error, setError] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    getMyEnrollments().then(
      (i) => { setItems(i); setError(false); },
      () => { setError(true); toast.error('Không tải được danh sách khoá học'); },
    );
  }, [nonce]);

  const learning = items?.filter((e) => !e.completedAt) ?? [];
  const done = items?.filter((e) => e.completedAt) ?? [];
  const list = (rows: MyEnrollment[], empty: string) =>
    rows.length ? (
      <ul className={GRID}>{rows.map((e) => <EnrollmentCard key={e.course.id} enrollment={e} />)}</ul>
    ) : (
      <p className="py-12 text-center text-muted-foreground">{empty}</p>
    );

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-extrabold text-foreground">Học tập của tôi</h1>

      {!items ? (
        error ? (
          <p className="text-muted-foreground">
            Không tải được danh sách khoá học. <Button variant="outline" size="sm" onClick={() => setNonce((n) => n + 1)}>Thử lại</Button>
          </p>
        ) : (
          <EnrollmentListSkeleton />
        )
      ) : items.length === 0 ? (
        <div className="py-20 text-center">
          <BookOpen className="mx-auto mb-4 size-10 text-muted-foreground" aria-hidden />
          <p className="mb-4 text-lg text-muted-foreground">Bạn chưa ghi danh khoá nào</p>
          <Link href="/courses" className={buttonVariants()}>Khám phá khoá học</Link>
        </div>
      ) : (
        <Tabs defaultValue={learning.length || !done.length ? 'learning' : 'done'}>
          <TabsList>
            <TabsTrigger value="learning">
              Đang học <span className="font-mono text-xs tabular-nums">{learning.length}</span>
            </TabsTrigger>
            <TabsTrigger value="done">
              Đã hoàn thành <span className="font-mono text-xs tabular-nums">{done.length}</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="learning" className="pt-4">{list(learning, 'Bạn đã học xong mọi khoá đã ghi danh.')}</TabsContent>
          <TabsContent value="done" className="pt-4">{list(done, 'Chưa có khoá nào hoàn thành.')}</TabsContent>
        </Tabs>
      )}
    </div>
  );
}

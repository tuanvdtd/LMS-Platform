'use client';

import type { ReactNode } from 'react';
import { CatalogCourseCard } from '@/components/shared/catalog-course-card';
import { ROW_COURSE, ScrollRow } from '@/components/shared/scroll-row';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { topicShortName } from '@/lib/category-links';
import { cn } from '@/lib/utils';
import type { RecommendedCourse, TopicRef } from '@/types/recommendations';

export function CourseRow({ label, courses, note }: {
  label: string;
  courses: RecommendedCourse[];
  note?: (course: RecommendedCourse) => ReactNode;
}) {
  if (courses.length < 3) {
    return (
      <div className={cn('grid gap-4', courses.length === 2 && 'lg:grid-cols-2')}>
        {courses.map((c) => <CatalogCourseCard key={c.id} course={c} note={note?.(c)} wide />)}
      </div>
    );
  }
  return (
    <ScrollRow label={label} item={ROW_COURSE}>
      {courses.map((c) => <CatalogCourseCard key={c.id} course={c} note={note?.(c)} />)}
    </ScrollRow>
  );
}

// value: con số đứng cạnh tên kỹ năng trên tab.
export function TopicTabs({ label, tabs }: { label: string; tabs: { topic: TopicRef; value?: number; content: ReactNode }[] }) {
  return (
    <Tabs defaultValue={tabs[0].topic.id} className="gap-5">
      <div className="-mx-4 -mt-2 overflow-x-auto border-b px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        <TabsList variant="line" aria-label={label} className="h-11! gap-5 p-0">
          {tabs.map(({ topic, value }) => (
            <TabsTrigger key={topic.id} value={topic.id} className="h-full flex-none gap-2 px-1 focus-visible:ring-inset after:bottom-0!">
              {topicShortName(topic.name)}
              {value !== undefined && <span className="font-mono text-xs font-semibold text-muted-foreground">{value}</span>}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map(({ topic, content }) => <TabsContent key={topic.id} value={topic.id}>{content}</TabsContent>)}
    </Tabs>
  );
}

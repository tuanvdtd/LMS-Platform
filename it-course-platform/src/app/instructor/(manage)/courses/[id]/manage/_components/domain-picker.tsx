'use client';

import { useEffect, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { listTopicDomains } from '@/lib/api/instructor-courses';
import type { CourseDomain, CourseTopic } from '@/types/instructor-course';
import { toggleDomain } from './course-topics';

// Các phần kiến thức của chủ đề đã chọn. Chủ đề chưa chia phần, hoặc tải lỗi, thì không hiện gì: mục này không bắt buộc.
export function DomainPicker({
  topics,
  value,
  onChange,
}: {
  topics: CourseTopic[];
  value: CourseDomain[];
  onChange: (domains: CourseDomain[]) => void;
}) {
  const [options, setOptions] = useState<Record<string, { id: string; name: string }[]>>({});
  const missing = topics.map((t) => t.id).filter((id) => !(id in options)).join();

  useEffect(() => {
    if (!missing) return;
    let stale = false;
    Promise.all(missing.split(',').map(async (id) => [id, await listTopicDomains(id).catch(() => [])] as const)).then((found) => {
      if (!stale) setOptions((prev) => ({ ...prev, ...Object.fromEntries(found) }));
    });
    return () => {
      stale = true;
    };
  }, [missing]);

  const groups = topics.filter((t) => options[t.id]?.length);
  if (!groups.length) return null;

  return (
    <div role="group" aria-labelledby="domains-label" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p id="domains-label" className="text-sm font-medium">Khoá này dạy phần nào?</p>
        <p className="text-sm text-muted-foreground">
          Chọn những phần khoá có bài giảng riêng. Học viên đang yếu phần nào sẽ được gợi ý khoá dạy phần đó.
        </p>
      </div>
      {groups.map((t) => (
        <fieldset key={t.id}>
          <legend className={groups.length > 1 ? 'mb-1 text-sm text-muted-foreground' : 'sr-only'}>{t.name}</legend>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {options[t.id].map((d) => (
              <label key={d.id} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox
                  checked={value.some((v) => v.id === d.id)}
                  onCheckedChange={() => onChange(toggleDomain(value, { ...d, topicId: t.id }))}
                />
                {d.name}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

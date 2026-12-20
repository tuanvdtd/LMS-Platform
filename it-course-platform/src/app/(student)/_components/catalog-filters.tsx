'use client';

import { createContext, useContext, useOptimistic, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import {
  catalogHref,
  countFilters,
  NO_FILTERS,
  RESULTS_ID,
  type CatalogParams,
  type CourseFacets,
  type SkillLevel,
} from '@/types/catalog';
import { LANGUAGE_LABEL, SKILL_LEVEL_LABEL } from '@/types/instructor-course';

type Filters = { params: CatalogParams; pending: boolean; set: (patch: Partial<CatalogParams>, toResults?: boolean) => void };
const FiltersContext = createContext<Filters | null>(null);

export function useCatalogFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error('useCatalogFilters phải nằm trong CatalogFilterProvider');
  return ctx;
}

// URL là nguồn sự thật. Lựa chọn mới hiện ngay bằng useOptimistic trong lúc chờ server, nên bấm liền nhiều ô
// vẫn cộng dồn đúng thay vì ô sau ghi đè ô trước.
export function CatalogFilterProvider({ base, params, children }: { base: string; params: CatalogParams; children: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [current, setCurrent] = useOptimistic(params);

  const set: Filters['set'] = (patch, toResults) => {
    const next = { ...current, ...patch, page: 1 };
    start(() => {
      setCurrent(next);
      router.push(catalogHref(base, next, {}), { scroll: false });
    });
    // Đang ở giữa danh sách dài thì kết quả mới nằm phía trên màn hình.
    const results = document.getElementById(RESULTS_ID);
    if (results && (toResults || results.getBoundingClientRect().top < 0)) {
      results.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  return <FiltersContext value={{ params: current, pending, set }}>{children}</FiltersContext>;
}

// Danh sách cũ ở lại và mờ đi trong lúc tải kết quả mới.
export function PendingResults({ className, children }: { className?: string; children: React.ReactNode }) {
  const { pending } = useCatalogFilters();
  return (
    <div aria-busy={pending} className={cn('transition-opacity duration-200', pending && 'pointer-events-none opacity-50', className)}>
      {children}
    </div>
  );
}

export function ClearFiltersButton(props: Pick<React.ComponentProps<typeof Button>, 'variant' | 'size' | 'className'>) {
  const { set } = useCatalogFilters();
  return (
    <Button type="button" {...props} onClick={() => set(NO_FILTERS)}>
      Xoá bộ lọc
    </Button>
  );
}

// Giữ một thứ tự cố định để cùng một bộ lọc luôn ra cùng một URL.
export const toggleLevel = (levels: SkillLevel[] = [], level: SkillLevel) => {
  const next = LEVELS.map((l) => l.level).filter((l) => levels.includes(l) !== (l === level));
  return next.length ? next : undefined;
};

const LEVELS = [
  { level: 'all_levels', bars: 0 },
  { level: 'beginner', bars: 1 },
  { level: 'intermediate', bars: 2 },
  { level: 'advanced', bars: 3 },
] as const;

function LevelBars({ bars, className }: { bars: number; className?: string }) {
  return (
    <span className={cn('flex h-4 items-end gap-0.5', className)} aria-hidden>
      {['h-1.5', 'h-2.5', 'h-4'].map((h, i) => (
        <span key={h} className={cn('w-1 rounded-full bg-current', h, i >= bars && 'opacity-25')} />
      ))}
    </span>
  );
}

type Counts = { scope: CourseFacets; facets?: CourseFacets };

// scope: số khoá của cả mục khi chưa lọc, quyết định nhóm nào đáng hiện (mục chỉ có khoá miễn phí thì không hỏi giá).
// facets: số khoá còn lại nếu chọn thêm, bằng 0 thì khoá lựa chọn đó lại.
function useFilterGroups({ scope, facets }: Counts) {
  const { params, set } = useCatalogFilters();
  const left = facets ?? scope;
  const several = (counts: Record<string, number>) => Object.values(counts).filter(Boolean).length > 1;
  return {
    levels:
      several(scope.level) || params.level
        ? LEVELS.filter(({ level }) => level !== 'all_levels' || scope.level.all_levels).map((l) => {
            const checked = params.level?.includes(l.level) ?? false;
            return { ...l, checked, empty: !checked && !left.level[l.level], toggle: () => set({ level: toggleLevel(params.level, l.level) }) };
          })
        : [],
    pairs: [
      (several(scope.price) || params.price) && {
        label: 'Giá',
        value: params.price,
        change: (v?: string) => set({ price: v as CatalogParams['price'] }),
        options: (['free', 'paid'] as const).map((v) => ({ value: v as string, label: PRICE_LABEL[v], empty: !left.price[v] })),
      },
      (several(scope.lang) || params.lang) && {
        label: 'Ngôn ngữ',
        value: params.lang,
        change: (v?: string) => set({ lang: v as CatalogParams['lang'] }),
        options: (['vi', 'en'] as const).map((v) => ({ value: v as string, label: LANGUAGE_LABEL[v], empty: !left.lang[v] })),
      },
    ].filter((g) => !!g),
  };
}

const PRICE_LABEL = { free: 'Miễn phí', paid: 'Trả phí' } as const;
type PairGroup = ReturnType<typeof useFilterGroups>['pairs'][number];

function FilterPanel({ className, ...counts }: Counts & { className?: string }) {
  const { levels, pairs } = useFilterGroups(counts);
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {levels.length > 0 && (
        <Group label="Trình độ">
          <ul className="-mx-2 flex flex-col">
            {levels.map(({ level, bars, checked, empty, toggle }) => (
              <li key={level}>
                <label
                  className={cn(
                    'flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm transition-colors lg:min-h-10',
                    empty ? 'cursor-not-allowed text-muted-foreground/70' : 'cursor-pointer text-foreground hover:bg-secondary',
                    checked && 'font-semibold',
                  )}
                >
                  <Checkbox checked={checked} disabled={empty} onCheckedChange={toggle} className="size-4.5 border-muted-foreground/60" />
                  <span className="flex-1">{SKILL_LEVEL_LABEL[level]}</span>
                  <LevelBars bars={bars} className={checked ? 'text-primary' : 'text-muted-foreground'} />
                </label>
              </li>
            ))}
          </ul>
        </Group>
      )}
      {pairs.map((g) => (
        <Group key={g.label} label={g.label}>
          <Pair group={g} />
        </Group>
      ))}
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-2 text-sm font-semibold text-foreground">{label}</legend>
      {children}
    </fieldset>
  );
}

// Hai lựa chọn loại trừ nhau; bấm lại lựa chọn đang bật thì bỏ, nên không cần mục "Tất cả".
function Pair({ group: g }: { group: PairGroup }) {
  return (
    <ToggleGroup aria-label={g.label} variant="outline" value={g.value ? [g.value] : []} onValueChange={(v) => g.change(v[0])} className="w-full">
      {g.options.map((o) => (
        <ToggleGroupItem
          key={o.value}
          value={o.value}
          disabled={o.empty && o.value !== g.value}
          className="h-11 flex-1 cursor-pointer aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:font-semibold aria-pressed:text-primary lg:h-10"
        >
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function FilterSidebar(counts: Counts) {
  const active = countFilters(useCatalogFilters().params) > 0;
  return (
    <aside aria-label="Bộ lọc" className="hidden w-60 shrink-0 self-start lg:sticky lg:top-header-6 lg:block">
      <div className="mb-4 flex h-9 items-center justify-between border-b pb-3">
        <h3 className="text-base font-bold text-foreground">Bộ lọc</h3>
        {active && <ClearFiltersButton variant="link" size="sm" className="px-0" />}
      </div>
      <FilterPanel {...counts} />
    </aside>
  );
}

// Dưới lg: cùng bảng lọc trong ngăn kéo. Ngăn mở suốt để chọn nhiều mục, nút cuối nói sẽ thấy bao nhiêu khoá.
export function FilterSheet({ total, ...counts }: Counts & { total: number }) {
  const { params, pending } = useCatalogFilters();
  const active = countFilters(params);
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" className="min-h-11 lg:hidden" />}>
        <SlidersHorizontal data-icon="inline-start" aria-hidden />
        Bộ lọc
        {active > 0 && <Badge className="tabular-nums">{active}</Badge>}
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>Bộ lọc</SheetTitle>
        </SheetHeader>
        <FilterPanel {...counts} className="overflow-y-auto px-4 pb-2" />
        <SheetFooter className="flex-row border-t">
          {active > 0 && <ClearFiltersButton variant="outline" className="min-h-11 flex-1" />}
          <SheetClose render={<Button className="min-h-11 flex-1" />}>
            {pending ? 'Đang lọc…' : total > 0 ? `Xem ${total.toLocaleString('vi-VN')} khoá học` : 'Đóng'}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

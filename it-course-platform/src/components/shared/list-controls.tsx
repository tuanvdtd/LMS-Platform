'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { ClientPagination } from '@/components/shared/client-pagination';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const setParams = useCallback(
    (next: Record<string, string | null>) => {
      const p = new URLSearchParams(params);
      for (const [k, v] of Object.entries(next)) {
        if (v) p.set(k, v);
        else p.delete(k);
      }
      router.replace(p.size ? `${pathname}?${p}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );
  return { params, setParams };
}

// Từ khoá nằm ở ?q, gõ xong 300ms mới áp và về trang 1.
export function useUrlSearch({ params, setParams }: ReturnType<typeof useUrlParams>) {
  const q = params.get('q') ?? '';
  const [search, setSearch] = useState(q);
  useEffect(() => {
    const term = search.trim();
    if (term === q) return;
    const t = setTimeout(() => setParams({ q: term || null, page: null }), 300);
    return () => clearTimeout(t);
  }, [search, q, setParams]);
  return {
    q,
    search,
    // Xoá từ khoá thì áp ngay, không chờ debounce: tránh đứng ở kết quả rỗng cũ.
    setSearch: (s: string) => {
      setSearch(s);
      if (!s.trim()) setParams({ q: null, page: null });
    },
  };
}

// Bộ lọc trạng thái, từ khoá và trang nằm trên URL (?status&q&page): quay lại từ trang chi tiết vẫn đúng chỗ.
// Đổi lọc hoặc từ khoá thì về trang 1.
export function useListParams<F extends string>(filters: readonly F[], fallback: F) {
  const url = useUrlParams();
  const { params, setParams } = url;
  const { q, search, setSearch } = useUrlSearch(url);
  const raw = params.get('status');
  const filter = filters.includes(raw as F) ? (raw as F) : fallback;
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  return {
    filter,
    q,
    page,
    search,
    setSearch,
    setFilter: (f: F) => setParams({ status: f === fallback ? null : f, page: null }),
    setPage: (n: number) => setParams({ page: n > 1 ? String(n) : null }),
  };
}

export function SearchBox({ value, onChange, label, className, inputClassName }: { value: string; onChange: (s: string) => void; label: string; className?: string; inputClassName?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        maxLength={100}
        className={cn('h-8 pr-8 pl-8 [&::-webkit-search-cancel-button]:hidden', inputClassName)}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Xoá từ khoá"
          className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function ListToolbar<F extends string>({
  label,
  filters,
  value,
  onFilter,
  search,
  onSearch,
  searchLabel,
}: {
  label: string;
  filters: { value: F; label: string; count: number }[];
  value: F;
  onFilter: (f: F) => void;
  search: string;
  onSearch: (s: string) => void;
  searchLabel: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <ToggleGroup
        variant="outline"
        size="sm"
        className="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1 [scrollbar-width:none]"
        aria-label={label}
        value={[value]}
        onValueChange={(v) => {
          const f = v[0] as F | undefined;
          if (f) onFilter(f);
        }}
      >
        {filters.map((f) => (
          <ToggleGroupItem key={f.value} value={f.value} className="gap-1.5 aria-pressed:border-primary/40 aria-pressed:bg-primary-soft aria-pressed:text-primary">
            {f.label}
            <span className="tabular-nums opacity-70">{f.count}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <SearchBox value={search} onChange={onSearch} label={searchLabel} className="sm:w-64" />
    </div>
  );
}

export function ListFooter({ page, pageSize, total, unit, onPage }: { page: number; pageSize: number; total: number; unit: string; onPage: (n: number) => void }) {
  if (!total) return null;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground tabular-nums">
        {(page - 1) * pageSize + 1}–{Math.min(total, page * pageSize)} trong {total} {unit}
      </p>
      {pageCount > 1 && <ClientPagination page={page} pageCount={pageCount} onPageChange={onPage} />}
    </div>
  );
}

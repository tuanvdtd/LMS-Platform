'use client';

import { ArrowUpDown, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { defaultSort, type CatalogSort } from '@/types/catalog';
import { useCatalogFilters } from './catalog-filters';

const SORT_LABEL: Record<CatalogSort, string> = {
  relevance: 'Liên quan nhất',
  newest: 'Mới nhất',
  popular: 'Phổ biến',
  price_asc: 'Giá tăng dần',
  price_desc: 'Giá giảm dần',
};

export function CatalogSortMenu() {
  const { params, set } = useCatalogFilters();
  const current = params.sort ?? defaultSort(params.q);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" className="min-h-11" />}>
        <ArrowUpDown data-icon="inline-start" aria-hidden />
        <span>
          <span className="font-normal text-muted-foreground max-sm:sr-only">Sắp xếp: </span>
          {SORT_LABEL[current]}
        </span>
        <ChevronDown data-icon="inline-end" className="text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-48">
        <DropdownMenuRadioGroup value={current} onValueChange={(sort: CatalogSort) => set({ sort })}>
          <DropdownMenuLabel>Sắp xếp theo</DropdownMenuLabel>
          {(Object.keys(SORT_LABEL) as CatalogSort[])
            .filter((s) => s !== 'relevance' || params.q)
            .map((s) => (
              <DropdownMenuRadioItem key={s} value={s} closeOnClick>
                {SORT_LABEL[s]}
              </DropdownMenuRadioItem>
            ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

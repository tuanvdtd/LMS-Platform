'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { CategoryNode } from '@/types';

export function CategoryFieldset({
  categories,
  selected,
  onChange,
}: {
  categories: CategoryNode[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const total = categories.reduce((n, c) => n + c.children.length, 0);
  const toggle = (ids: string[], on: boolean) => {
    const rest = selected.filter((id) => !ids.includes(id));
    onChange(on ? [...rest, ...ids] : rest);
  };

  return (
    <fieldset className="min-w-0">
      <legend className="flex w-full items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">Danh mục phụ trách</span>
        {total > 0 && (
          <span className="text-muted-foreground tabular-nums">
            Đã chọn {selected.length}/{total}
          </span>
        )}
      </legend>
      {total === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Không thể tải danh mục</p>
      ) : (
        <div className="mt-2 divide-y rounded-lg border">
          {categories
            .filter((root) => root.children.length > 0)
            .map((root) => {
              const ids = root.children.map((c) => c.id);
              const picked = ids.filter((id) => selected.includes(id)).length;
              const all = picked === ids.length;
              return (
                <div key={root.id} role="group" aria-labelledby={`mod-root-${root.id}-label`} className="flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`mod-root-${root.id}`}
                      checked={all}
                      indeterminate={picked > 0 && !all}
                      onCheckedChange={() => toggle(ids, !all)}
                    />
                    <Label id={`mod-root-${root.id}-label`} htmlFor={`mod-root-${root.id}`} className="font-semibold">
                      {root.name}
                    </Label>
                    <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                      {picked}/{ids.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-x-4 gap-y-3 pl-6 sm:grid-cols-2 md:grid-cols-3">
                    {root.children.map((c) => (
                      <div key={c.id} className="flex items-start gap-2">
                        <Checkbox id={`mod-cat-${c.id}`} checked={selected.includes(c.id)} onCheckedChange={(v) => toggle([c.id], v)} />
                        <Label htmlFor={`mod-cat-${c.id}`} className="leading-4 font-normal">
                          {c.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </fieldset>
  );
}

export function AssignedCategories({ categories, assigned }: { categories: CategoryNode[]; assigned: { id: string; name: string }[] }) {
  if (assigned.length === 0) return <span className="text-muted-foreground">Chưa gán</span>;
  const groups = categories
    .map((root) => ({ root, picked: root.children.filter((c) => assigned.some((a) => a.id === c.id)) }))
    .filter((g) => g.picked.length > 0);
  return (
    <ul className="flex max-w-sm min-w-52 flex-col gap-1">
      {groups.map(({ root, picked }) => {
        const names = picked.length === root.children.length ? 'Tất cả' : picked.map((c) => c.name).join(', ');
        return (
          <li key={root.id} className="line-clamp-2" title={`${root.name}: ${names}`}>
            <span className="font-medium">{root.name}:</span> <span className="text-muted-foreground">{names}</span>
          </li>
        );
      })}
    </ul>
  );
}

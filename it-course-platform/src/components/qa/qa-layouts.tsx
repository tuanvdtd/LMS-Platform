// src/components/qa/qa-layouts.tsx — Hỏi đáp giảng viên dạng bảng: bấm dòng mở câu hỏi trong drawer phải.
'use client';

import type { ReactNode } from 'react';
import { CheckCircle2, Hourglass } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { timeAgo } from '@/lib/time-ago';
import { UserAvatar, type LocalQuestion } from './qa-thread';

export type QaLayout = 'list' | 'table';

const excerpt = (body: string) => body.replace(/[`*_#>]/g, '');
const answered = (q: LocalQuestion) => q.answers.some((a) => a.isInstructor && a.status === 'sent');

export function AnswerStatus({ q }: { q: LocalQuestion }) {
  return answered(q) ? (
    <Badge variant="success"><CheckCircle2 aria-hidden />Đã trả lời</Badge>
  ) : (
    <Badge variant="warning"><Hourglass aria-hidden />Chờ trả lời</Badge>
  );
}

export function QuestionTable({ items, onOpen }: { items: LocalQuestion[]; onOpen: (key: string) => void }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-64">Câu hỏi</TableHead>
            <TableHead className="hidden min-w-48 md:table-cell">Khoá · Bài</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Trả lời</TableHead>
            <TableHead>Trạng thái</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((q) => (
            <TableRow
              key={q.key}
              tabIndex={0}
              className="cursor-pointer"
              onClick={() => onOpen(q.key)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(q.key); } }}
            >
              <TableCell className="max-w-md whitespace-normal">
                <div className="flex gap-3">
                  <UserAvatar author={q.author} className="size-8" />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{q.author.name}</span> · {timeAgo(q.createdAt)}
                    </span>
                    <p className="line-clamp-2 text-sm">{excerpt(q.body)}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden max-w-64 whitespace-normal md:table-cell">
                <p className="line-clamp-1 text-sm">{q.course.title}</p>
                {q.item && <p className="line-clamp-1 text-xs text-muted-foreground">{q.item.title}</p>}
              </TableCell>
              <TableCell className="hidden text-right tabular-nums sm:table-cell">{q.answers.length}</TableCell>
              <TableCell><AnswerStatus q={q} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function QuestionSheet({ q, onClose, children }: { q: LocalQuestion | undefined; onClose: () => void; children: ReactNode }) {
  return (
    <Sheet open={!!q} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent side="right" className="data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {q && (
          <>
            <SheetHeader>
              <SheetTitle>Câu hỏi của {q.author.name}</SheetTitle>
              <SheetDescription>{q.course.title}{q.item && ` · ${q.item.title}`}</SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 pb-6">{children}</div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

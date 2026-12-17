'use client';

import { useState } from 'react';
import { CircleCheck, Eye, EyeOff, RotateCw, TriangleAlert } from 'lucide-react';
import { useKeyed } from '@/app/instructor/(dashboard)/analytics/_components/use-keyed';
import { CodeEditor } from '@/app/learn/[courseSlug]/code/[itemId]/_components/editor-panel';
import { IoBlock, PANEL_TABS } from '@/app/learn/[courseSlug]/code/[itemId]/_components/result-panel';
import { Markdown } from '@/components/markdown';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getApprovalExercise } from '@/lib/api/course-approvals';
import { DIFFICULTY_LABEL } from '@/lib/skills';
import { type ExerciseDetail, type ExerciseTest, LANGUAGES } from '@/types/exercise';

const loadExercise = (key: string) => {
  const [approvalId, itemId] = key.split('|');
  return getApprovalExercise(approvalId, itemId);
};

const H4 = 'text-sm font-semibold text-foreground';
const CODE = '[&_.cm-editor]:max-h-96';

export function ExerciseReview({ approvalId, itemId, verified }: { approvalId: string; itemId: string; verified: boolean }) {
  const { data: ex, error, reload } = useKeyed(`${approvalId}|${itemId}`, loadExercise);

  if (error) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
        <TriangleAlert className="size-4 shrink-0 text-warning" aria-hidden />
        <span>Không tải được bài code.</span>
        <Button size="sm" variant="outline" onClick={reload}>
          <RotateCw data-icon="inline-start" />
          Thử lại
        </Button>
      </div>
    );
  }
  if (!ex) {
    return (
      <div role="status" aria-busy="true" aria-label="Đang tải bài code" className="flex flex-col gap-3">
        <Skeleton className="h-4 w-64 max-w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-sm font-medium">
          Độ khó {DIFFICULTY_LABEL[ex.difficulty].toLowerCase()} · {ex.languages.map((l) => LANGUAGES[l]).join(', ')}
        </p>
        <Badge variant={verified ? 'success' : 'warning'}>
          {verified ? <CircleCheck aria-hidden /> : <TriangleAlert aria-hidden />}
          {verified ? 'Đã kiểm lời giải' : 'Chưa kiểm lời giải'}
        </Badge>
      </div>
      <Tabs defaultValue="statement" className="min-w-0 gap-4">
        <div className="sticky -top-5 z-10 border-b bg-popover">
          <TabsList variant="line" className={PANEL_TABS} aria-label="Nội dung bài code">
            <TabsTrigger value="statement" className="flex-none px-3">Đề bài</TabsTrigger>
            <TabsTrigger value="tests" className="flex-none px-3">Test ({ex.tests.length})</TabsTrigger>
            <TabsTrigger value="code" className="flex-none px-3">Lời giải</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="statement">
          <Statement ex={ex} />
        </TabsContent>
        <TabsContent value="tests">
          <TestCases tests={ex.tests} />
        </TabsContent>
        <TabsContent value="code">
          <Solutions ex={ex} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Statement({ ex }: { ex: ExerciseDetail }) {
  return (
    <div className="flex max-w-[75ch] flex-col gap-5">
      {ex.learningObjective && (
        <p className="text-sm text-pretty">
          <span className="font-semibold">Mục tiêu: </span>
          {ex.learningObjective}
        </p>
      )}
      {ex.instructions.trim() ? <Markdown>{ex.instructions}</Markdown> : <Missing>Bài chưa có đề.</Missing>}
      {ex.hints.length > 0 && (
        <section className="flex flex-col gap-2">
          <h4 className={H4}>Gợi ý cho học viên</h4>
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm">
            {ex.hints.map((h, i) => (
              <li key={i} className="whitespace-pre-wrap">{h}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

function TestCases({ tests }: { tests: ExerciseTest[] }) {
  if (tests.length === 0) return <Missing>Bài chưa có test nào.</Missing>;
  const open = tests.filter((t) => t.isPublic).length;
  const points = tests.reduce((sum, t) => sum + t.points, 0);
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs text-muted-foreground tabular-nums">
        {open} test công khai, {tests.length - open} test ẩn · tổng {points} điểm
      </p>
      <ol className="divide-y">
        {tests.map((t, i) => (
          <li key={t.id} className="flex flex-col gap-2 py-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium tabular-nums">Test {i + 1}</span>
              <Badge variant={t.isPublic ? 'info' : 'secondary'}>
                {t.isPublic ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
                {t.isPublic ? 'Công khai' : 'Ẩn'}
              </Badge>
              <span className="text-xs text-muted-foreground tabular-nums">{t.points} điểm</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <IoBlock label="Input" value={t.input} />
              <IoBlock label="Output mong đợi" value={t.expectedOutput} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Solutions({ ex }: { ex: ExerciseDetail }) {
  const [language, setLanguage] = useState(ex.languages[0]);
  const starter = ex.starters.find((s) => s.language === language);
  const label = LANGUAGES[language];
  return (
    <div className="flex flex-col gap-5">
      {ex.languages.length > 1 && (
        <ToggleGroup
          variant="outline"
          aria-label="Ngôn ngữ lời giải"
          value={[language]}
          onValueChange={(v) => {
            const next = ex.languages.find((l) => l === v[0]);
            if (next) setLanguage(next);
          }}
        >
          {ex.languages.map((l) => (
            <ToggleGroupItem
              key={l}
              value={l}
              className="aria-pressed:border-primary/40 aria-pressed:bg-primary-soft aria-pressed:text-primary max-sm:h-11"
            >
              {LANGUAGES[l]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <section className="flex min-w-0 flex-col gap-2">
        <h4 className={H4}>Lời giải mẫu</h4>
        {starter?.solutionCode?.trim() ? (
          <CodeEditor language={language} value={starter.solutionCode} readOnly minHeight="0" className={CODE} ariaLabel={`Lời giải mẫu ${label}`} />
        ) : (
          <Missing>Chưa có lời giải mẫu {label}.</Missing>
        )}
      </section>
      {starter?.code.trim() && (
        <section className="flex min-w-0 flex-col gap-2">
          <h4 className={H4}>Code khởi đầu cho học viên</h4>
          <CodeEditor language={language} value={starter.code} readOnly minHeight="0" className={CODE} ariaLabel={`Code khởi đầu ${label}`} />
        </section>
      )}
      {ex.solutionExplanation && (
        <section className="flex max-w-[75ch] flex-col gap-2">
          <h4 className={H4}>Giải thích lời giải</h4>
          <Markdown>{ex.solutionExplanation}</Markdown>
        </section>
      )}
    </div>
  );
}

function Missing({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-medium text-warning">
      <TriangleAlert className="size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

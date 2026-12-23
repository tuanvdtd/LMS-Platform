'use client';

import { useState } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { ArrowLeft, CircleAlert, CircleCheck, CircleDashed, Loader2, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { type ExerciseDetail, type Language, LANGUAGES, MAX_TESTS, type VerifyReport } from '@/types/exercise';
import { GuardedLink } from '../../../_components/guarded-link';
import type { CodeValues } from './code-form';
import { CODE_LABEL, CodeField, type CodeView, LanguagePicker } from './code-pane';
import { StatementField, type StatementValues, SupportFields } from './statement-tab';
import { TestPane } from './test-pane';

type Tab = 'statement' | 'support' | CodeView | 'tests';
const STRIP = 'flex h-12 shrink-0 items-center justify-between gap-3 border-b px-5';
const PANEL = 'flex min-h-0 min-w-0 flex-col rounded-none';

// Cùng điều kiện BE xét trước khi chạy lời giải.
function missingOf({ languages, starters, tests }: CodeValues): string[] {
  return [
    ...languages.filter((l) => !starters[l].solutionCode.trim()).map((l) => `lời giải mẫu ${LANGUAGES[l]}`),
    ...(tests.length === 0 ? ['ít nhất 1 test'] : tests.some((t) => t.isPublic) ? [] : ['1 test công khai']),
  ];
}

export function Workbench({
  exercise,
  statement,
  code,
  lectures,
  locked,
  report,
  busy,
  back,
  onSave,
  onVerify,
}: {
  exercise: ExerciseDetail;
  statement: UseFormReturn<StatementValues>;
  code: UseFormReturn<CodeValues>;
  lectures: { id: string; title: string }[];
  locked: boolean;
  report: VerifyReport | null;
  busy: 'save' | 'verify' | null;
  back: string;
  onSave: () => void;
  onVerify: () => void;
}) {
  const missing = missingOf(useWatch({ control: code.control }) as CodeValues);
  const codeDirty = code.formState.isDirty;
  const dirty = codeDirty || statement.formState.isDirty;
  const recheck = exercise.isPublished && !codeDirty;
  const languages = useWatch({ control: code.control, name: 'languages' });
  const tests = useWatch({ control: code.control, name: 'tests' });
  const [picked, setPicked] = useState<Language>(languages[0]);
  const lang = languages.includes(picked) ? picked : languages[0];
  const [left, setLeft] = useState<Tab>('statement');
  const [right, setRight] = useState<Tab>('code');
  const [index, setIndex] = useState(0);
  const reveal = (tab: Tab) => {
    if (tab === 'statement' || tab === 'support') setLeft(tab);
    else setRight(tab);
  };

  // Báo cáo mới có lỗi → mở đúng chỗ lỗi.
  const [seenReport, setSeenReport] = useState(report);
  if (report !== seenReport) {
    setSeenReport(report);
    const broken = report?.languages.find((l) => l.compileError);
    const failed = new Set(
      report?.languages.flatMap((l) => l.tests.filter((t) => t.status !== 'accepted' || t.slow).map((t) => t.testCaseId)),
    );
    const first = exercise.tests.findIndex((t) => failed.has(t.id));
    if (broken) {
      setPicked(broken.language);
      reveal('solutionCode');
    } else if (first >= 0) {
      setIndex(first);
      reveal('tests');
    }
  }

  // Lưu bị chặn bởi ô ở tab đang đóng → mở tab đó.
  const { errors: codeErrors, submitCount: codeSubmits } = code.formState;
  const { errors: statementErrors, submitCount: statementSubmits } = statement.formState;
  const submits = codeSubmits + statementSubmits;
  const badLang = languages.find((l) => codeErrors.starters?.[l]);
  const badTab: Record<Tab, boolean> = {
    statement: !!statementErrors.instructions,
    support: !!(statementErrors.hints || statementErrors.solutionExplanation || statementErrors.relatedItemId),
    code: languages.some((l) => codeErrors.starters?.[l]?.code),
    solutionCode: languages.some((l) => codeErrors.starters?.[l]?.solutionCode),
    tests: !!codeErrors.tests,
  };
  const [seenSubmits, setSeenSubmits] = useState(submits);
  if (submits !== seenSubmits) {
    setSeenSubmits(submits);
    const bad = (Object.keys(badTab) as Tab[]).find((t) => badTab[t]);
    if (bad) reveal(bad);
    if (badLang) setPicked(badLang);
    const badTest = tests.findIndex((_, k) => codeErrors.tests?.[k]);
    if (badTest >= 0) setIndex(badTest);
  }

  const hint =
    busy === 'verify'
      ? 'Quá trình kiểm tra có thể mất vài chục giây.'
      : missing.length > 0
        ? `Còn thiếu: ${missing.join(', ')}`
        : codeDirty
          ? 'Kiểm tra sẽ lưu code và test trước khi chạy.'
          : '';

  const codeField = (view: CodeView) => <CodeField form={code} view={view} lang={lang} locked={locked} report={report} />;

  return (
    <div data-workbench className="flex flex-col bg-card lg:h-[calc(100dvh-3.75rem)]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2.5">
        <GuardedLink href={back} className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), '-ml-2 max-sm:h-11')}>
          <ArrowLeft data-icon="inline-start" />
          Khung chương trình
        </GuardedLink>
        <h1 className="min-w-0 truncate text-base font-bold">{exercise.title}</h1>
        {exercise.isPublished ? (
          <Badge variant="success">
            <CircleCheck data-icon="inline-start" />
            Đã xuất bản
          </Badge>
        ) : (
          <Badge variant="secondary">
            <CircleDashed data-icon="inline-start" />
            Chưa xuất bản
          </Badge>
        )}
        {!locked && (
          <div className="ml-auto flex flex-wrap items-center gap-2 max-sm:w-full">
            <p className={cn('mr-1 text-sm text-muted-foreground', missing.length > 0 && 'font-medium text-warning')} aria-live="polite">
              {hint}
            </p>
            <Button type="button" variant="outline" className="max-sm:h-11" disabled={!dirty || !!busy} onClick={onSave}>
              {busy === 'save' ? 'Đang lưu…' : 'Lưu'}
            </Button>
            <Button
              type="button"
              variant={recheck ? 'outline' : 'default'}
              className="max-sm:h-11 max-sm:flex-1"
              disabled={missing.length > 0 || !!busy}
              aria-busy={busy === 'verify' || undefined}
              onClick={onVerify}
            >
              {busy === 'verify' ? (
                <Loader2 data-icon="inline-start" className="animate-spin motion-reduce:animate-none" />
              ) : (
                <ShieldCheck data-icon="inline-start" />
              )}
              {busy === 'verify' ? 'Đang chạy lời giải…' : recheck ? 'Kiểm tra lại' : 'Kiểm tra & xuất bản'}
            </Button>
          </div>
        )}
      </div>
      {report && <Outcome report={report} published={exercise.isPublished} />}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <Tabs value={left} onValueChange={(v) => setLeft(v as Tab)} className="min-h-0 min-w-0 gap-0 lg:w-[42%] lg:border-r">
          <div className={STRIP}>
            <TabStrip label="Nội dung đề" tabs={[['statement', 'Đề bài'], ['support', 'Gợi ý & lời giải']]} bad={badTab} />
          </div>
          <TabsContent value="statement" className={PANEL}>
            <fieldset disabled={locked} className="contents">
              <StatementField form={statement} />
            </fieldset>
          </TabsContent>
          <TabsContent value="support" className={PANEL}>
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-7">
              <fieldset disabled={locked} className="contents">
                <SupportFields form={statement} lectures={lectures} locked={locked} />
              </fieldset>
            </div>
          </TabsContent>
        </Tabs>
        <Tabs value={right} onValueChange={(v) => setRight(v as Tab)} className="min-h-0 min-w-0 flex-1 gap-0 max-lg:border-t">
          <div className={cn(STRIP, 'max-sm:h-auto max-sm:flex-wrap max-sm:gap-y-0 max-sm:pb-2')}>
            <TabStrip
              label="Code và test"
              tabs={[['code', CODE_LABEL.code], ['solutionCode', CODE_LABEL.solutionCode], ['tests', `Test ${tests.length}/${MAX_TESTS}`]]}
              bad={badTab}
            />
            {right !== 'tests' && <LanguagePicker form={code} lang={lang} onLang={setPicked} locked={locked} />}
          </div>
          <TabsContent value="code" className={PANEL}>
            {codeField('code')}
          </TabsContent>
          <TabsContent value="solutionCode" className={PANEL}>
            {codeField('solutionCode')}
          </TabsContent>
          <TabsContent value="tests" className={PANEL}>
            <TestPane form={code} locked={locked} report={report} index={index} onIndex={setIndex} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function TabStrip({ label, tabs, bad }: { label: string; tabs: [Tab, string][]; bad: Record<Tab, boolean> }) {
  return (
    <TabsList variant="line" aria-label={label} className="h-12! gap-6 p-0">
      {tabs.map(([value, text]) => (
        <TabsTrigger key={value} value={value} className="flex-none px-0 after:bottom-0!">
          {text}
          {bad[value] && <CircleAlert className="text-destructive" aria-label="có lỗi" />}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

function Outcome({ report, published }: { report: VerifyReport; published: boolean }) {
  const failed = report.languages.flatMap((l) => {
    if (l.compileError) return [`${LANGUAGES[l.language]}: lỗi biên dịch`];
    if (l.tests.at(-1)?.status === 'time_limit_exceeded') return [`${LANGUAGES[l.language]}: quá thời gian ở test ${l.tests.length}`];
    const bad = l.tests.filter((t) => t.status !== 'accepted').length;
    return bad ? [`${LANGUAGES[l.language]}: ${bad}/${l.tests.length} test không đạt`] : [];
  });
  const Icon = report.passed ? CircleCheck : CircleAlert;
  return (
    <div
      role={report.passed ? 'status' : 'alert'}
      className={cn(
        'flex items-start gap-2 border-b px-4 py-2 text-sm',
        report.passed ? 'bg-success-soft text-success' : 'bg-destructive/5 text-destructive',
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        <span className="font-semibold">
          {report.passed
            ? 'Lời giải đạt toàn bộ test. Bài tập đã được xuất bản.'
            : published
              ? 'Lời giải mẫu chưa đạt, bài tập vẫn đang xuất bản.'
              : 'Bài tập chưa được xuất bản.'}
        </span>{' '}
        {[...failed, ...report.problems].join('. ')}
      </p>
    </div>
  );
}

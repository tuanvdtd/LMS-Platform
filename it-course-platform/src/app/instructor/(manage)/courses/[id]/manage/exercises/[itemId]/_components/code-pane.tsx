'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Controller, useWatch, type UseFormReturn } from 'react-hook-form';
import { ChevronDown, CircleAlert, Plus, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FieldError } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { STARTER_TEMPLATES } from '@/lib/code-templates';
import { CPU_LIMIT_MS, type Language, LANGUAGE_IDS, LANGUAGES, MEMORY_LIMIT_KB, RUNTIME_NOTE, VERIFY_BUDGET_PCT, type VerifyReport } from '@/types/exercise';
import type { CodeValues } from './code-form';

const CodeEditor = dynamic(() => import('@/components/code-editor').then((m) => m.CodeEditor), {
  ssr: false,
  loading: () => <Skeleton className="m-5 h-60" />,
});

export type CodeView = 'code' | 'solutionCode';
export const CODE_LABEL: Record<CodeView, string> = { code: 'Code khởi đầu', solutionCode: 'Lời giải mẫu' };
const EMPTY = { code: '', solutionCode: '' };

const noteOf = (view: CodeView, lang: Language) =>
  view === 'code'
    ? `Học viên thấy đoạn code này khi mở bài, nên bao gồm phần đọc input và in kết quả. Môi trường chạy: ${RUNTIME_NOTE[lang]}.`
    : `Chỉ hiển thị với học viên đã làm đúng bài. Mỗi test giới hạn ${CPU_LIMIT_MS[lang] / 1000} s CPU, ${MEMORY_LIMIT_KB / 1024} MB; lời giải phải chạy trong ${VERIFY_BUDGET_PCT}% thời gian.`;

// Ô code phủ kín khung chứa, ghi chú nằm ở chân.
export function CodeField({
  form,
  view,
  lang,
  locked,
  report,
}: {
  form: UseFormReturn<CodeValues>;
  view: CodeView;
  lang: Language;
  locked: boolean;
  report: VerifyReport | null;
}) {
  const compileError = view === 'solutionCode' && report?.languages.find((l) => l.language === lang)?.compileError;
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <Controller
        key={`${lang}.${view}`}
        control={form.control}
        name={`starters.${lang}.${view}`}
        render={({ field, fieldState }) => (
          <>
            <CodeEditor
              language={lang}
              value={field.value}
              onChange={field.onChange}
              readOnly={locked}
              height="100%"
              minHeight="0px"
              ariaLabel={`${CODE_LABEL[view]} – ${LANGUAGES[lang]}. Nhấn Esc rồi Tab để rời khỏi ô.`}
              className="rounded-none border-0 max-lg:h-96 lg:min-h-0 lg:flex-1 [&_.cm-content]:py-4 [&_.cm-gutters]:border-0! [&_.cm-gutters]:bg-card! [&_.cm-gutters]:pl-3 [&_.cm-scroller]:font-mono! [&_.cm-scroller]:leading-6!"
            />
            {fieldState.error && (
              <div className="px-6 py-2">
                <FieldError errors={[fieldState.error]} />
              </div>
            )}
          </>
        )}
      />
      {compileError && (
        <pre className="max-h-40 shrink-0 overflow-auto border-t border-destructive/40 bg-destructive/5 px-6 py-3 font-mono text-xs whitespace-pre-wrap text-destructive" role="alert">
          {compileError}
        </pre>
      )}
      <p className="shrink-0 border-t px-6 py-2.5 text-xs text-muted-foreground">{noteOf(view, lang)}</p>
    </div>
  );
}

export function LanguagePicker({
  form,
  lang,
  onLang,
  locked,
}: {
  form: UseFormReturn<CodeValues>;
  lang: Language;
  onLang: (lang: Language) => void;
  locked: boolean;
}) {
  const {
    control,
    setValue,
    getValues,
    formState: { errors },
  } = form;
  const languages = useWatch({ control, name: 'languages' });
  const [removing, setRemoving] = useState<Language | null>(null);

  const drop = (l: Language) => {
    setValue('languages', languages.filter((x) => x !== l), { shouldDirty: true });
    setValue(`starters.${l}`, EMPTY, { shouldDirty: true });
  };
  const add = (l: Language) => {
    setValue(`starters.${l}`, { code: STARTER_TEMPLATES[l], solutionCode: '' }, { shouldDirty: true });
    setValue('languages', LANGUAGE_IDS.filter((x) => x === l || languages.includes(x)), { shouldDirty: true });
    onLang(l);
  };
  const remove = (l: Language) => {
    const s = getValues(`starters.${l}`);
    if (s.code === STARTER_TEMPLATES[l] && !s.solutionCode.trim()) drop(l);
    else setRemoving(l);
  };
  const others = LANGUAGE_IDS.filter((l) => !languages.includes(l));

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button type="button" size="sm" variant="outline" className="max-sm:h-11" />}>
          <span className="text-muted-foreground">Ngôn ngữ:</span>
          {LANGUAGES[lang]}
          {languages.some((l) => errors.starters?.[l]) && <CircleAlert className="text-destructive" aria-label="có lỗi" />}
          <ChevronDown data-icon="inline-end" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuRadioGroup value={lang} onValueChange={(l: Language) => onLang(l)}>
            <DropdownMenuLabel>Đang dùng trong bài</DropdownMenuLabel>
            {languages.map((l) => (
              <DropdownMenuRadioItem key={l} value={l} closeOnClick>
                {LANGUAGES[l]}
                {errors.starters?.[l] && <CircleAlert className="text-destructive" aria-label="có lỗi" />}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          {!locked && others.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Thêm ngôn ngữ</DropdownMenuLabel>
                {others.map((l) => (
                  <DropdownMenuItem key={l} onClick={() => add(l)}>
                    <Plus />
                    {LANGUAGES[l]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </>
          )}
          {!locked && languages.length > 1 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => remove(lang)}>
                <Trash2 />
                Bỏ {LANGUAGES[lang]} khỏi bài
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={!!removing} onOpenChange={(open) => !open && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bỏ ngôn ngữ {removing && LANGUAGES[removing]}?</AlertDialogTitle>
            <AlertDialogDescription>
              Code khởi đầu và lời giải mẫu {removing && LANGUAGES[removing]} sẽ bị xoá. Thay đổi có hiệu lực sau khi lưu.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost">Giữ lại</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (removing) drop(removing);
                setRemoving(null);
              }}
            >
              Bỏ ngôn ngữ
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

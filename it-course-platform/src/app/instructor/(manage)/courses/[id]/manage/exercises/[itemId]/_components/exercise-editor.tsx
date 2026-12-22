'use client';

import { PAGE_TITLE } from '@/components/layout/instructor-page';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { type FieldValues, type Path, useForm, type UseFormSetError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { apiMessage } from '@/lib/api/checkout';
import { getCurriculum } from '@/lib/api/curriculum';
import { getExercise, updateExercise, updateExerciseCode, verifyExercise } from '@/lib/api/exercise';
import { lectureOptions } from '@/types/curriculum';
import type { ExerciseDetail, VerifyReport } from '@/types/exercise';
import { useCourse, useDirtySync } from '../../../_components/course-provider';
import { submitToPromise } from '../../../_components/form-save';
import { GuardedLink } from '../../../_components/guarded-link';
import Loading from '../loading';
import { codeField, codeSchema, type CodeValues, toCodePayload, toCodeValues } from './code-form';
import {
  statementField,
  statementSchema,
  type StatementValues,
  toStatementPayload,
  toStatementValues,
} from './statement-tab';
import { Workbench } from './workbench';

type Lecture = { id: string; title: string };

// Trang soạn bài code. Tải bài + danh sách bài giảng (cho ô "Bài giảng liên quan").
export function ExerciseEditor({ courseId, itemId }: { courseId: string; itemId: string }) {
  const [exercise, setExercise] = useState<ExerciseDetail | null>(null);
  const [error, setError] = useState<'not_found' | 'failed' | null>(null);
  const [lectures, setLectures] = useState<Lecture[]>([]);

  const load = useCallback(
    () =>
      getExercise(courseId, itemId).then(
        (ex) => {
          setExercise(ex);
          setError(null);
        },
        (e: unknown) => setError(axios.isAxiosError(e) && e.response?.status === 404 ? 'not_found' : 'failed'),
      ),
    [courseId, itemId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    getCurriculum(courseId).then(
      (res) => setLectures(lectureOptions(res.sections)),
      () => toast.error('Không thể tải danh sách bài giảng'),
    );
  }, [courseId]);

  const back = `/instructor/courses/${courseId}/manage/curriculum`;
  if (error === 'not_found') {
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className={PAGE_TITLE}>Không tìm thấy bài tập</h1>
        <p className="text-sm text-muted-foreground">Bài tập không tồn tại hoặc đã bị xoá khỏi khung chương trình.</p>
        <GuardedLink href={back} className={buttonVariants({ variant: 'outline' })}>
          Về khung chương trình
        </GuardedLink>
      </div>
    );
  }
  if (error === 'failed') {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm text-muted-foreground">Không thể tải bài tập.</p>
        <Button onClick={() => void load()}>Thử lại</Button>
      </div>
    );
  }
  if (!exercise) return <Loading />;
  return <Editor courseId={courseId} itemId={itemId} initial={exercise} lectures={lectures} back={back} />;
}

type ApiFieldError = { path: string[]; message: string };

function Editor({
  courseId,
  itemId,
  initial,
  lectures,
  back,
}: {
  courseId: string;
  itemId: string;
  initial: ExerciseDetail;
  lectures: Lecture[];
  back: string;
}) {
  const { course, patchCourse } = useCourse();
  const locked = course.status === 'in_review';
  const [exercise, setExercise] = useState(initial);
  const [report, setReport] = useState<VerifyReport | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [thenVerify, setThenVerify] = useState(false);

  const statement = useForm<StatementValues>({ resolver: zodResolver(statementSchema), defaultValues: toStatementValues(initial) });
  const code = useForm<CodeValues>({ resolver: zodResolver(codeSchema), defaultValues: toCodeValues(initial) });
  const statementDirty = statement.formState.isDirty;
  const codeDirty = code.formState.isDirty;

  // 400 → lỗi dưới từng ô theo path; path không gắn được ô nào / lỗi khác → toast message của BE.
  function failSave<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>, toField: (path: string[]) => string | null) {
    const res = axios.isAxiosError(err) ? err.response : undefined;
    if (res?.status === 409 && res.data?.code === 'COURSE_LOCKED') patchCourse({ status: 'in_review' });
    const fieldErrors: ApiFieldError[] = res?.status === 400 ? (res.data?.errors ?? []) : [];
    let unmapped = fieldErrors.length === 0;
    for (const e of fieldErrors) {
      const name = toField(e.path);
      if (name) setError(name as Path<T>, { message: e.message });
      else unmapped = true;
    }
    if (unmapped) toast.error(apiMessage(err, 'Lưu thất bại, vui lòng thử lại'));
  }

  async function saveStatement(values: StatementValues): Promise<boolean> {
    try {
      const { exercise: ex } = await updateExercise(courseId, itemId, toStatementPayload(values));
      setExercise(ex);
      statement.reset(toStatementValues(ex));
      return true;
    } catch (err) {
      failSave(err, statement.setError, statementField);
      return false;
    }
  }

  async function saveCode(values: CodeValues): Promise<boolean> {
    try {
      const { exercise: ex } = await updateExerciseCode(courseId, itemId, toCodePayload(values));
      setExercise(ex);
      code.reset(toCodeValues(ex));
      setReport(null); // báo cáo cũ không còn đúng với code/test mới
      return true;
    } catch (err) {
      failSave(err, code.setError, (path) => codeField(path, values.languages));
      return false;
    }
  }

  async function verify() {
    setVerifying(true);
    try {
      const r = await verifyExercise(courseId, itemId);
      setReport(r);
      if (r.passed) setExercise((e) => ({ ...e, isPublished: true }));
      // verify không trả bài → tải lại để cập nhật trạng thái xuất bản.
      await getExercise(courseId, itemId).then(setExercise, () => {});
    } catch (err) {
      const res = axios.isAxiosError(err) ? err.response : undefined;
      if (res?.status === 409 && res.data?.code === 'COURSE_LOCKED') patchCourse({ status: 'in_review' });
      toast.error(apiMessage(err, 'Không thể kiểm tra lời giải, vui lòng thử lại'));
    } finally {
      setVerifying(false);
    }
  }

  // Lưu code gỡ bài khỏi trạng thái xuất bản nên phải hỏi trước nếu bài đang xuất bản.
  async function saveForms(verifyAfter: boolean, confirmed = false): Promise<boolean> {
    if (statementDirty && !(await submitToPromise(statement.handleSubmit, saveStatement)())) return false;
    if (codeDirty) {
      if (exercise.isPublished && !confirmed) {
        setThenVerify(verifyAfter);
        void code.handleSubmit(() => setConfirmUnpublish(true))();
        return false;
      }
      if (!(await submitToPromise(code.handleSubmit, saveCode)())) return false;
    }
    if (verifyAfter) await verify();
    else
      toast.success(
        codeDirty && exercise.isPublished
          ? 'Đã lưu. Bài tập đã được gỡ xuất bản, vui lòng kiểm tra lại lời giải'
          : 'Đã lưu bài tập',
      );
    return true;
  }
  useDirtySync(statementDirty || codeDirty, () => saveForms(false), () => {
    statement.reset();
    code.reset();
  });

  return (
    <>
      <Workbench
        exercise={exercise}
        statement={statement}
        code={code}
        lectures={lectures}
        locked={locked}
        report={report}
        back={back}
        busy={verifying ? 'verify' : statement.formState.isSubmitting || code.formState.isSubmitting ? 'save' : null}
        onSave={() => void saveForms(false)}
        onVerify={() => void saveForms(true)}
      />
      <AlertDialog open={confirmUnpublish} onOpenChange={setConfirmUnpublish}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Lưu code & test?</AlertDialogTitle>
            <AlertDialogDescription>
              Bài tập sẽ bị gỡ xuất bản cho đến khi lời giải được kiểm tra lại. Bạn có muốn lưu?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost">Huỷ</AlertDialogCancel>
            <Button
              onClick={() => {
                setConfirmUnpublish(false);
                void saveForms(thenVerify, true);
              }}
            >
              {thenVerify ? 'Lưu & kiểm tra' : 'Lưu & gỡ xuất bản'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

'use client';

import Image from 'next/image';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { updateCourse } from '@/lib/api/instructor-courses';
import { cn } from '@/lib/utils';
import type { CategoryNode } from '@/types';
import {
  type CourseDetail,
  type CourseDomain,
  type CourseLanguage,
  type CourseTopic,
  LANGUAGE_LABEL,
  SKILL_LEVEL_LABEL,
  type SkillLevel,
} from '@/types/instructor-course';
import { CategoryPicker } from './category-picker';
import { useCourse, useDirtySync } from './course-provider';
import { domainsOf, sortDomains } from './course-topics';
import { DomainPicker } from './domain-picker';
import { applySaveError, PageHeader, SaveBar, submitToPromise } from './form-save';
import { PromoVideoUpload } from './promo-video-upload';
import { ThumbnailUpload } from './thumbnail-upload';
import { TopicPicker } from './topic-picker';

const TITLE_MAX = 60;
const SUBTITLE_MAX = 120;
const MIN_WORDS = 200; // gợi ý, khớp MIN_DESCRIPTION_WORDS ở BE
const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

// Giới hạn khớp BE. Select chỉ cho chọn giá trị hợp lệ nên enum không kiểm lại.
const schema = z.object({
  title: z.string().trim().min(1, 'Nhập tiêu đề khoá học').max(TITLE_MAX, `Tối đa ${TITLE_MAX} ký tự`),
  subtitle: z.string().trim().max(SUBTITLE_MAX, `Tối đa ${SUBTITLE_MAX} ký tự`),
  description: z.string().refine((s) => countWords(s) <= 5000, 'Tối đa 5000 từ'),
  language: z.custom<CourseLanguage>(),
  level: z.custom<SkillLevel | null>(),
  categoryId: z.string().nullable(),
  topics: z.custom<CourseTopic[]>(),
  domains: z.custom<CourseDomain[]>(),
});
type Values = z.infer<typeof schema>;

const toValues = (c: CourseDetail): Values => ({
  title: c.title,
  subtitle: c.subtitle ?? '',
  description: c.description ?? '',
  language: c.language,
  level: c.level,
  categoryId: c.category?.id ?? null,
  topics: c.topics,
  domains: sortDomains(c.domains),
});

export function BasicsForm({ categories }: { categories: CategoryNode[] }) {
  const { course, setCourse } = useCourse();
  const locked = course.status === 'in_review';
  const categoryLocked = !!course.publishedAt && !!course.category;
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(course) });
  const [title, subtitle, description, level, topics] = useWatch({
    control,
    name: ['title', 'subtitle', 'description', 'level', 'topics'],
  });
  const primaryTopic = topics.find((t) => t.isPrimary);
  const words = countWords(description);

  async function onSubmit(values: Values): Promise<boolean> {
    const { topics, domains: picked, ...fields } = values;
    const domains = domainsOf(picked, topics);
    try {
      const updated = await updateCourse(course.id, {
        ...fields,
        topics: topics.map(({ id, isPrimary }) => ({ id, isPrimary })),
        domainIds: domains.map((d) => d.id),
      });
      setCourse(updated);
      reset({ ...values, domains });
      toast.success('Đã lưu');
      return true;
    } catch (err) {
      applySaveError(err, setError, () => setCourse({ ...course, status: 'in_review' }));
      return false;
    }
  }

  useDirtySync(isDirty, submitToPromise(handleSubmit, onSubmit), () => reset());

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <PageHeader
        title="Trang giới thiệu khoá"
        description="Thông tin đầy đủ giúp học viên dễ tìm thấy và lựa chọn khoá học của bạn."
      />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <fieldset disabled={locked} className="flex min-w-0 flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Giới thiệu khoá học</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <FormField label="Tiêu đề khoá học" htmlFor="title" error={errors.title?.message} counter={`${title.length}/${TITLE_MAX}`}
                hint="Ngắn gọn, có từ khoá chính. Ví dụ: “NestJS từ cơ bản đến triển khai thực tế”.">
                <Input id="title" maxLength={TITLE_MAX} className="h-10" aria-invalid={!!errors.title} {...register('title')} />
              </FormField>

              <FormField label="Phụ đề" htmlFor="subtitle" error={errors.subtitle?.message} counter={`${subtitle.length}/${SUBTITLE_MAX}`}>
                <Input
                  id="subtitle"
                  maxLength={SUBTITLE_MAX}
                  placeholder="Tóm tắt kết quả học viên đạt được"
                  className="h-10"
                  aria-invalid={!!errors.subtitle}
                  {...register('subtitle')}
                />
              </FormField>

              <FormField
                label="Mô tả khoá học"
                htmlFor="description"
                error={errors.description?.message}
                counter={
                  <span className={cn('inline-flex items-center gap-1 font-sans font-medium', words >= MIN_WORDS ? 'text-success' : 'text-warning')}>
                    {words >= MIN_WORDS && <Check className="size-3.5" aria-hidden />}
                    {words} từ · cần ≥ {MIN_WORDS}
                  </span>
                }
              >
                <Textarea
                  id="description"
                  rows={8}
                  placeholder="Khoá học dạy gì, học xong làm được gì, phù hợp với ai…"
                  className="min-h-40 max-h-[30rem]"
                  aria-invalid={!!errors.description}
                  {...register('description')}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* overflow-visible: Card mặc định overflow-hidden cắt mất danh sách kết quả tìm chủ đề. */}
          <Card className="overflow-visible">
            <CardHeader>
              <CardTitle className="text-base">Thông tin cơ bản</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Ngôn ngữ" htmlFor="language">
                  <Controller
                    control={control}
                    name="language"
                    render={({ field }) => (
                      <EnumSelect id="language" labels={LANGUAGE_LABEL} value={field.value} onChange={field.onChange} placeholder="Chọn ngôn ngữ" />
                    )}
                  />
                </FormField>
                <FormField label="Cấp độ" htmlFor="level" error={errors.level?.message}>
                  <Controller
                    control={control}
                    name="level"
                    render={({ field }) => (
                      <EnumSelect id="level" labels={SKILL_LEVEL_LABEL} value={field.value} onChange={field.onChange} placeholder="Chọn cấp độ" />
                    )}
                  />
                </FormField>
              </div>

              <FormField
                anchor="category"
                label="Thể loại"
                htmlFor="category-l1"
                error={errors.categoryId?.message}
                hint={categoryLocked ? 'Không thể thay đổi thể loại sau lần xuất bản đầu tiên.' : undefined}
              >
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field }) => (
                    <CategoryPicker
                      categories={categories}
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.categoryId}
                      disabled={categoryLocked}
                    />
                  )}
                />
              </FormField>

              <FormField
                anchor="topic"
                label="Chủ đề"
                htmlFor="topic-search"
                error={errors.topics?.message}
                hint="Tối đa 3 chủ đề. Chủ đề chính là nội dung trọng tâm, các chủ đề còn lại giúp học viên dễ tìm thấy khoá học."
              >
                <Controller
                  control={control}
                  name="topics"
                  render={({ field }) => <TopicPicker value={field.value} onChange={field.onChange} invalid={!!errors.topics} />}
                />
              </FormField>

              <Controller
                control={control}
                name="domains"
                render={({ field }) => <DomainPicker topics={topics} value={field.value} onChange={field.onChange} />}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Hình ảnh &amp; video</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <ThumbnailUpload disabled={locked} />
              <PromoVideoUpload disabled={locked} />
            </CardContent>
          </Card>
        </fieldset>

        <aside className="flex flex-col gap-2.5 lg:sticky lg:top-23">
          <p className="text-sm font-semibold text-foreground">Xem trước thẻ khoá học</p>
          <Card className="gap-0 overflow-hidden py-0">
            {course.thumbnailUrl ? (
              <Image src={course.thumbnailUrl} alt="" width={300} height={169} unoptimized className="aspect-video w-full object-cover" />
            ) : (
              <div className="flex aspect-video items-center justify-center bg-muted text-muted-foreground/50">
                <ImageIcon className="size-7" />
              </div>
            )}
            <div className="flex flex-col gap-1.5 p-3.5">
              <p className="text-[15px]/snug font-bold">{title.trim() || 'Tiêu đề khoá học'}</p>
              <p className="text-[13px]/snug text-muted-foreground">{subtitle.trim() || 'Phụ đề sẽ hiện ở đây'}</p>
              {(level || primaryTopic) && (
                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {level && <Badge variant="secondary" className="rounded-md">{SKILL_LEVEL_LABEL[level]}</Badge>}
                  {primaryTopic && <Badge variant="secondary" className="rounded-md">{primaryTopic.name}</Badge>}
                </div>
              )}
            </div>
          </Card>
          <p className="text-[12.5px]/normal text-muted-foreground">Xem trước nội dung bạn đang soạn.</p>
        </aside>
      </div>

      <SaveBar isDirty={isDirty} isSubmitting={isSubmitting} locked={locked} onDiscard={() => reset()} />
    </form>
  );
}

function FormField({
  label,
  htmlFor,
  anchor,
  error,
  hint,
  counter,
  children,
}: {
  label: string;
  htmlFor: string;
  anchor?: string; // id để checklist cuộn tới, khi control không có id trùng anchor
  error?: string;
  hint?: string;
  counter?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Field id={anchor} data-invalid={!!error || undefined} className="scroll-mt-20 rounded-lg transition-shadow">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
        {counter && <span className="font-mono text-xs text-muted-foreground">{counter}</span>}
      </div>
      {children}
      {hint && <FieldDescription>{hint}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

function EnumSelect<T extends string>({
  id,
  labels,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  labels: Record<T, string>;
  value: T | null;
  onChange: (value: T) => void;
  placeholder: string;
}) {
  return (
    <Select items={labels} value={value} onValueChange={(v) => v && onChange(v as T)}>
      <SelectTrigger id={id} className="w-full scroll-mt-20">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {(Object.keys(labels) as T[]).map((key) => (
            <SelectItem key={key} value={key}>
              {labels[key]}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

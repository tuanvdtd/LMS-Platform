"use client";

import { Fragment, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Check, ChevronDown, CircleCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { fmtNum } from "@/lib/analytics";
import { listCoupons } from "@/lib/api/coupons";
import { cn } from "@/lib/utils";
import { isCouponLive } from "@/types/checkout";
import { type ChecklistKey, formatPrice } from "@/types/instructor-course";
import { useCourse } from "./course-provider";
import { GuardedLink } from "./guarded-link";
import { SubmitDialog } from "./submit-dialog";

type Entry = { label: string; key?: ChecklistKey; page?: "goals" | "curriculum" | "basics" | "pricing" | "promotions"; optional?: true };

// Mục không có page = "Sắp có".
const GROUPS: { title: string; entries: Entry[] }[] = [
  {
    title: "Lên kế hoạch",
    entries: [{ label: "Học viên mục tiêu", key: "goals", page: "goals" }],
  },
  {
    title: "Tạo nội dung",
    entries: [{ label: "Khung chương trình", key: "curriculum", page: "curriculum" }],
  },
  {
    title: "Xuất bản",
    entries: [
      { label: "Trang giới thiệu khoá", key: "basics", page: "basics" },
      { label: "Định giá", page: "pricing", optional: true },
      { label: "Khuyến mại", page: "promotions", optional: true },
    ],
  },
];

function StepIcon({ done }: { done: boolean }) {
  return done ? (
    <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
      <Check className="size-3.5" strokeWidth={3} />
    </span>
  ) : (
    <span className="size-5.5 shrink-0 rounded-full border-2 border-muted-foreground/40" />
  );
}

// Bước không bắt buộc và chưa thiết lập.
const OptionalIcon = () => (
  <span className="size-5.5 shrink-0 rounded-full border-2 border-dashed border-muted-foreground/40" />
);

export function ChecklistSidebar() {
  const { course, liveCoupons, setLiveCoupons } = useCourse();
  const pathname = usePathname();
  const base = `/instructor/courses/${course.id}/manage`;
  const done = course.checklist.filter((c) => c.done).length;
  const total = course.checklist.length;
  const left = total - done;
  const [submitOpen, setSubmitOpen] = useState(false);
  // Dưới md checklist nằm trên nội dung trang → mặc định thu gọn, tự thu lại khi sang bước khác.
  const [stepsOpen, setStepsOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(pathname);
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    setStepsOpen(false);
  }
  const canSubmit = left === 0 && (course.status === "draft" || course.status === "unpublished");
  // Khoá đang bán không còn gì để gửi duyệt: thay tiến độ bằng tình trạng bán.
  const live = course.status === "published";
  const sellable = live && course.priceAmount > 0;
  useEffect(() => {
    if (!sellable) return;
    // Lỗi tải bỏ qua: mục Khuyến mại giữ nhãn "Tuỳ chọn".
    listCoupons(course.id).then(
      (d) => setLiveCoupons(d.items.filter((c) => isCouponLive(c)).length),
      () => undefined,
    );
  }, [course.id, sellable, setLiveCoupons]);
  // Khoá nháp giá 0 có thể là chưa chọn giá, nên chỉ tính là xong khi đã có giá hoặc đã xuất bản.
  const optionalSteps: Partial<Record<NonNullable<Entry["page"]>, { done: boolean; note: string }>> = {
    pricing: { done: course.priceAmount > 0 || !!course.publishedAt, note: formatPrice(course.priceAmount) },
    promotions: liveCoupons ? { done: true, note: `${liveCoupons} coupon` } : undefined,
  };

  return (
    <aside className="group-has-data-workbench/shell:hidden flex flex-col gap-5 border-b bg-background px-4 py-5 md:sticky md:top-15 md:h-[calc(100vh-3.75rem)] md:overflow-y-auto md:border-r md:border-b-0">
      <div className="flex flex-col gap-2 px-2.5">
        {live ? (
          <>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
              <CircleCheck className="size-4" aria-hidden />
              Đang bán · {fmtNum(course.enrollmentCount)} học viên
            </p>
            <Link
              href={`/course/${course.slug}`}
              target="_blank"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-fit")}
            >
              Xem trang bán
              <ArrowUpRight data-icon="inline-end" />
            </Link>
          </>
        ) : (
          <>
            <div className="flex justify-between text-sm">
              <span className="font-semibold">Tiến độ gửi duyệt</span>
              <span className="text-muted-foreground">
                {done}/{total} bước
              </span>
            </div>
            <Progress
              value={(done / total) * 100}
              className="[&_[data-slot=progress-indicator]]:bg-success"
              aria-label="Tiến độ gửi duyệt"
            />
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2.5 w-fit md:hidden"
          aria-expanded={stepsOpen}
          aria-controls="manage-steps"
          onClick={() => setStepsOpen((o) => !o)}
        >
          {stepsOpen ? "Thu gọn các bước" : "Xem các bước"}
          <ChevronDown data-icon="inline-end" className={cn("transition-transform", stepsOpen && "rotate-180")} />
        </Button>
      </div>

      <nav
        id="manage-steps"
        className={cn("flex flex-col gap-4", !stepsOpen && "max-md:hidden")}
        aria-label="Các bước tạo khoá học"
      >
        {GROUPS.map((group, gi) => (
          <Fragment key={group.title}>
            {gi > 0 && <Separator />}
            <div className="flex flex-col gap-0.5">
              <h2 className="px-2.5 pb-1 text-xs font-semibold text-muted-foreground">
                {group.title}
              </h2>
              {group.entries.map((entry) => {
                const item = course.checklist.find((c) => c.key === entry.key);
                if (!entry.page) {
                  return (
                    <div
                      key={entry.label}
                      className="flex items-center gap-2.5 px-2.5 py-2 text-sm opacity-55"
                    >
                      <StepIcon done={false} />
                      <span className="flex-1">{entry.label}</span>
                      <span className="text-xs text-muted-foreground">
                        Sắp có
                      </span>
                    </div>
                  );
                }
                const href = `${base}/${entry.page}`;
                // Trang soạn quiz nằm trong bước Khung chương trình.
                const active = pathname === href || (entry.page === "curriculum" && pathname.startsWith(`${base}/quizzes/`));
                const missing = item && !item.done ? item.missing : [];
                const optional = entry.optional ? (optionalSteps[entry.page] ?? { done: false, note: "Tuỳ chọn" }) : null;
                return (
                  <div key={entry.label}>
                    <GuardedLink
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-muted",
                        active &&
                          "bg-primary-soft font-semibold text-primary hover:bg-primary-soft",
                      )}
                    >
                      {optional && !optional.done ? <OptionalIcon /> : <StepIcon done={optional?.done ?? !!item?.done} />}
                      <span className="flex-1">{entry.label}</span>
                      {optional && <span className="text-xs font-normal text-muted-foreground tabular-nums">{optional.note}</span>}
                      {missing.length > 0 && !active && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning">
                          <TriangleAlert className="size-3" aria-hidden />
                          còn {missing.length}
                        </span>
                      )}
                    </GuardedLink>
                    {active && missing.length > 0 && (
                      <ul className="flex flex-col pt-0.5 pb-2">
                        {missing.map((m) => (
                          <li key={m.message}>
                            <GuardedLink
                              href={`${href}#${m.anchor}`}
                              className="block py-1 pl-10.5 text-[12.5px]/snug text-warning hover:underline"
                            >
                              {m.message}
                            </GuardedLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </Fragment>
        ))}
      </nav>

      <div className={cn("mt-auto flex flex-col gap-2 border-t px-2.5 pt-4", live && "hidden")}>
        <Button className="w-full" disabled={!canSubmit} onClick={() => setSubmitOpen(true)}>
          Gửi duyệt
        </Button>
        <p className="text-[12.5px]/normal text-muted-foreground">
          {course.status === "in_review"
            ? "Khoá học đang chờ duyệt."
            : left > 0
                ? `Hoàn thành ${left} bước còn lại để gửi duyệt.`
                : "Mọi bước đã xong, sẵn sàng gửi duyệt."}
        </p>
        <SubmitDialog open={submitOpen} onOpenChange={setSubmitOpen} />
      </div>
    </aside>
  );
}

-- Gỡ nội dung vi phạm + báo cáo bài viết

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'content_moderation';

-- AlterEnum
ALTER TYPE "ReportTargetType" ADD VALUE 'post';

-- AlterEnum
ALTER TYPE "ReportReason" ADD VALUE 'inappropriate';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AuditAction" ADD VALUE 'course_remove';
ALTER TYPE "AuditAction" ADD VALUE 'course_restore';
ALTER TYPE "AuditAction" ADD VALUE 'post_remove';
ALTER TYPE "AuditAction" ADD VALUE 'post_restore';
ALTER TYPE "AuditAction" ADD VALUE 'report_dismiss';

-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "removedAt" TIMESTAMP(3),
ADD COLUMN     "removedReason" TEXT;

-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "removedAt" TIMESTAMP(3);


-- Mỗi người chỉ một báo cáo đang mở cho một đối tượng; báo lại sau khi đã xử lý thì được.
CREATE UNIQUE INDEX "content_reports_open_unique" ON "content_reports"("reporterId", "targetType", "targetId") WHERE status = 'open';

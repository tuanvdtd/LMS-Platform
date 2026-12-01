-- Hoàn tiền: yêu cầu của học viên, refund tạo trước khi gọi Stripe, khấu trừ giảng viên ở kỳ sau.
CREATE TYPE "RefundReason" AS ENUM ('charged_not_enrolled', 'duplicate_charge', 'not_as_described');
CREATE TYPE "RefundRequestStatus" AS ENUM ('pending', 'approved', 'rejected');

ALTER TYPE "AuditAction" ADD VALUE 'refund_issue';
ALTER TYPE "AuditAction" ADD VALUE 'refund_reject';
ALTER TYPE "NotificationType" ADD VALUE 'refund';

ALTER TABLE "order_items" ADD COLUMN "clawbackPayoutId" UUID;

ALTER TABLE "refunds" ADD COLUMN "createdById" UUID,
ADD COLUMN "failureReason" TEXT,
ADD COLUMN "requestId" UUID,
ALTER COLUMN "providerRefundId" DROP NOT NULL;

CREATE TABLE "refund_requests" (
    "id" UUID NOT NULL,
    "orderItemId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "reason" "RefundReason" NOT NULL,
    "note" TEXT,
    "status" "RefundRequestStatus" NOT NULL DEFAULT 'pending',
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "rejectReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refund_requests_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "refund_requests_orderItemId_key" ON "refund_requests"("orderItemId");
CREATE INDEX "refund_requests_status_createdAt_idx" ON "refund_requests"("status", "createdAt");
CREATE INDEX "refund_requests_userId_idx" ON "refund_requests"("userId");
CREATE INDEX "order_items_clawbackPayoutId_idx" ON "order_items"("clawbackPayoutId");
CREATE UNIQUE INDEX "refunds_requestId_key" ON "refunds"("requestId");
CREATE INDEX "refunds_orderItemId_idx" ON "refunds"("orderItemId");
-- Một item chỉ có một lần hoàn đang chạy hoặc đã thành công.
CREATE UNIQUE INDEX "refunds_item_active" ON "refunds"("orderItemId") WHERE "status" <> 'failed';

ALTER TABLE "order_items" ADD CONSTRAINT "order_items_clawbackPayoutId_fkey" FOREIGN KEY ("clawbackPayoutId") REFERENCES "payouts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "refund_requests"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "refund_requests" ADD CONSTRAINT "refund_requests_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "refund_requests" ADD CONSTRAINT "refund_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "refund_requests" ADD CONSTRAINT "refund_requests_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

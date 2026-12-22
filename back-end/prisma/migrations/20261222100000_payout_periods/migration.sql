ALTER TYPE "NotificationType" ADD VALUE 'payout';
ALTER TYPE "AuditAction" ADD VALUE 'payout_paid';
ALTER TYPE "AuditAction" ADD VALUE 'payout_reopen';

ALTER TABLE "payouts" ADD COLUMN "bankChangedAt" TIMESTAMP(3);

CREATE TABLE "payout_periods" (
    "period" TEXT NOT NULL,
    "closedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closedById" UUID,

    CONSTRAINT "payout_periods_pkey" PRIMARY KEY ("period"),
    CONSTRAINT "chk_payout_periods_period" CHECK ("period" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$')
);
ALTER TABLE "payout_periods" ADD CONSTRAINT "payout_periods_closedById_fkey" FOREIGN KEY ("closedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

INSERT INTO "payout_periods" ("period", "closedAt")
SELECT "period", MIN("createdAt") FROM "payouts" GROUP BY "period";

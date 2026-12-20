CREATE TABLE "moderator_profiles" (
    "userId" UUID NOT NULL,
    "contactEmail" TEXT NOT NULL,

    CONSTRAINT "moderator_profiles_pkey" PRIMARY KEY ("userId")
);
ALTER TABLE "moderator_profiles" ADD CONSTRAINT "moderator_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "moderator_profiles" ("userId", "contactEmail")
SELECT "id", "email" FROM "user" WHERE "role" = 'moderator';

ALTER TABLE "course_approvals" ADD COLUMN "claimedById" UUID, ADD COLUMN "claimedAt" TIMESTAMP(3);
ALTER TABLE "course_approvals" ADD CONSTRAINT "course_approvals_claimedById_fkey" FOREIGN KEY ("claimedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

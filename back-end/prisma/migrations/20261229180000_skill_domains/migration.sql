CREATE TABLE "skill_domains" (
    "id" UUID NOT NULL,
    "topicId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "skill_domains_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "course_domains" (
    "courseId" UUID NOT NULL,
    "domainId" UUID NOT NULL,

    CONSTRAINT "course_domains_pkey" PRIMARY KEY ("courseId","domainId")
);

ALTER TABLE "skill_questions" ADD COLUMN "domainId" UUID;

CREATE UNIQUE INDEX "skill_domains_topicId_name_key" ON "skill_domains"("topicId", "name");
CREATE INDEX "course_domains_domainId_idx" ON "course_domains"("domainId");
CREATE INDEX "skill_questions_domainId_idx" ON "skill_questions"("domainId");

ALTER TABLE "skill_domains" ADD CONSTRAINT "skill_domains_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "course_domains" ADD CONSTRAINT "course_domains_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "course_domains" ADD CONSTRAINT "course_domains_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "skill_domains"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "skill_questions" ADD CONSTRAINT "skill_questions_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "skill_domains"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Chuyển nhãn chữ sang ID. Thứ tự tạm theo tên; pnpm seed:skills đặt lại theo danh sách trong mã nguồn.
INSERT INTO "skill_domains" ("id", "topicId", "name", "position")
SELECT gen_random_uuid(), "topicId", "domain", row_number() OVER (PARTITION BY "topicId" ORDER BY "domain")
FROM (SELECT DISTINCT "topicId", "domain" FROM "skill_questions" WHERE "domain" IS NOT NULL) d;

UPDATE "skill_questions" q SET "domainId" = d."id"
FROM "skill_domains" d WHERE d."topicId" = q."topicId" AND d."name" = q."domain";

-- Cột "domain" giữ lại để bản đang chạy vẫn đọc được; xoá ở migration sau khi bản mới đã lên.

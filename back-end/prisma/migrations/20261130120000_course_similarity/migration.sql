-- Khoá hay được học cùng. Bảng dẫn xuất, chỉ thêm mới, không đụng dữ liệu cũ.

-- CreateTable
CREATE TABLE "course_similarity" (
    "courseId" UUID NOT NULL,
    "similarId" UUID NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "course_similarity_pkey" PRIMARY KEY ("courseId","similarId")
);

-- CreateIndex
CREATE INDEX "course_similarity_courseId_score_idx" ON "course_similarity"("courseId", "score" DESC);

-- AddForeignKey
ALTER TABLE "course_similarity" ADD CONSTRAINT "course_similarity_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "course_similarity" ADD CONSTRAINT "course_similarity_similarId_fkey" FOREIGN KEY ("similarId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

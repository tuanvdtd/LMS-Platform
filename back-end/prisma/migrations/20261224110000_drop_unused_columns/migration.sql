ALTER TABLE "courses" DROP COLUMN "qaEnabled", DROP COLUMN "lectureCount", DROP COLUMN "totalDurationSec";
ALTER TABLE "course_reviews" DROP COLUMN "instructorReply", DROP COLUMN "instructorRepliedAt";
ALTER TABLE "certificates" DROP COLUMN "pdfUrl";
ALTER TABLE "topics" DROP COLUMN "description";

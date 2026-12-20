-- Viết tay từ `prisma migrate diff`, đã bỏ 3 DROP INDEX uq_*_position và DROP 4 cột cũ của instructor_profiles (drift, xem README).
DROP FUNCTION refresh_analytics_views();
DROP MATERIALIZED VIEW mv_course_copurchase;
DROP MATERIALIZED VIEW mv_course_completion;
DROP MATERIALIZED VIEW mv_item_dropoff;

DROP TABLE "announcements";
DROP TABLE "email_logs";
DROP TABLE "video_watch_segments";

DROP TYPE "EmailStatus";

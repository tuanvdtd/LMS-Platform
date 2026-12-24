-- Nội dung đã chuyển sang user_profiles ở merge_profile_identity; 4 cột này không còn trong schema.prisma.
ALTER TABLE "instructor_profiles" DROP COLUMN "headline", DROP COLUMN "bio", DROP COLUMN "website", DROP COLUMN "socials";

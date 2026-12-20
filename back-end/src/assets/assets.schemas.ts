import { z } from 'zod';
import { PDF_MAX_BYTES, PROMO_MAX_BYTES, THUMBNAIL_MAX_BYTES, VIDEO_MAX_BYTES } from './file-check.js';

// Body xin URL tải lên, mỗi kind có loại file + cỡ riêng. kind lạ → 400.
const fileName = z.string().trim().min(1).max(255);
const mp4 = z.literal('video/mp4', 'Chỉ nhận video MP4');
const image = z.enum(['image/jpeg', 'image/png', 'image/webp'], 'Chỉ nhận ảnh JPG, PNG hoặc WebP');

// Ảnh hồ sơ: POST /me/avatar/uploads, mọi tài khoản đều dùng được.
export const avatarUploadSchema = z
  .object({ fileName, mimeType: image, sizeBytes: z.int().min(1).max(THUMBNAIL_MAX_BYTES, 'Ảnh tối đa 5 MB') })
  .strict();
export type AvatarUploadInput = z.output<typeof avatarUploadSchema>;

export const createUploadSchema = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('document'),
      fileName,
      mimeType: z.literal('application/pdf', 'Chỉ nhận file PDF'),
      sizeBytes: z.int().min(1).max(PDF_MAX_BYTES, 'PDF tối đa 1 GB'),
    })
    .strict(),
  z
    .object({
      kind: z.literal('thumbnail'),
      fileName,
      mimeType: image,
      sizeBytes: z.int().min(1).max(THUMBNAIL_MAX_BYTES, 'Ảnh tối đa 5 MB'),
    })
    .strict(),
  z
    .object({
      kind: z.literal('video'),
      fileName,
      mimeType: mp4,
      sizeBytes: z.int().min(1).max(VIDEO_MAX_BYTES, 'Video tối đa 1 GB'),
      // Thời lượng lấy từ FE (video.duration), server không đo.
      durationSec: z.int('Thiếu thời lượng video').min(0, 'Thời lượng video không hợp lệ').max(24 * 3600, 'Video tối đa 24 giờ'),
    })
    .strict(),
  z
    .object({
      kind: z.literal('promo'),
      fileName,
      mimeType: mp4,
      sizeBytes: z.int().min(1).max(PROMO_MAX_BYTES, 'Video giới thiệu tối đa 200 MB'),
    })
    .strict(),
]);
export type CreateUploadInput = z.output<typeof createUploadSchema>;

export const libraryQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  kind: z.enum(['document', 'video']).default('document'),
});
export type LibraryQuery = z.output<typeof libraryQuerySchema>;

// Trang Thư viện file: phân trang, tìm theo tên, lọc theo tình trạng dùng.
export const libraryPageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().trim().max(100).optional(),
  filter: z.enum(['all', 'used', 'unused', 'failed']).default('all'),
  order: z.enum(['desc', 'asc']).default('desc'),
});
export type LibraryPageQuery = z.output<typeof libraryPageQuerySchema>;

import type { PrismaService } from '../infra/prisma.service.js';
import type { RedisService } from '../infra/redis.js';
import type { StorageService } from '../infra/storage.service.js';
import { LearnService } from './learn.service.js';

const ITEM_ID = '01a00000-0000-7000-8000-000000000001';
const VIDEO = { id: 'v1', status: 'ready', hlsKey: 'hls/v1/index.m3u8', storageKey: 'videos/u/a.mp4', kind: 'video' };
const PDF = { kind: 'document', status: 'ready', storageKey: 'documents/u/a.pdf', fileName: 'bai.pdf' };

const open = (item: object) => {
  const row = {
    id: ITEM_ID,
    courseId: 'c1',
    title: 'Bài',
    description: null,
    durationSec: 0,
    isDownloadable: false,
    videoAsset: null,
    documentAsset: null,
    resources: [],
    ...item,
  };
  const prisma = {
    curriculumItem: { findFirst: () => Promise.resolve(row) },
    enrollment: { findFirst: () => Promise.resolve({ id: 'e1' }) },
    itemProgress: { findUnique: () => Promise.resolve(null) },
  } as unknown as PrismaService;
  const storage = {
    signVideoPrefix: (prefix: string, key: string) => Promise.resolve(`cdn:${prefix}|${key}`),
    presignGet: (bucket: string, key: string, _ttl: number, download?: { fileName: string }) =>
      Promise.resolve(`${bucket}:${key}${download ? `>${download.fileName}` : ''}`),
  } as unknown as StorageService;
  return new LearnService(prisma, storage, {} as RedisService).lecture('khoa', 'u1', ITEM_ID);
};

describe('LearnService.lecture — link nội dung', () => {
  it('video → playlist HLS ký cả thư mục, không có link tải', async () => {
    const res = await open({ lectureKind: 'video', videoAsset: VIDEO });
    expect(res).toMatchObject({ mediaUrl: 'cdn:hls/v1/|hls/v1/index.m3u8', downloadUrl: null });
  });

  it('video đang xử lý → chưa có link', async () => {
    const res = await open({ lectureKind: 'video', videoAsset: { ...VIDEO, status: 'processing', hlsKey: null } });
    expect(res).toMatchObject({ mediaUrl: null, downloadUrl: null });
  });

  it('video thiếu bản HLS → không trả file MP4 gốc', async () => {
    await expect(open({ lectureKind: 'video', videoAsset: { ...VIDEO, hlsKey: null } })).rejects.toThrow('Not Found');
  });

  it('PDF cho tải → link xem và link tải mang tên file', async () => {
    const res = await open({ lectureKind: 'document', documentAsset: PDF, isDownloadable: true });
    expect(res).toMatchObject({
      mediaUrl: 'private:documents/u/a.pdf',
      downloadUrl: 'private:documents/u/a.pdf>bai.pdf',
    });
  });

  it('PDF không cho tải → chỉ có link xem', async () => {
    const res = await open({ lectureKind: 'document', documentAsset: PDF });
    expect(res).toMatchObject({ mediaUrl: 'private:documents/u/a.pdf', downloadUrl: null });
  });
});

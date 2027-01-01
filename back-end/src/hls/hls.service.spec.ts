import { HlsService } from './hls.service.js';
import type { MediaConvertGateway } from './mediaconvert.gateway.js';
import type { PrismaService } from '../infra/prisma.service.js';

const ENV = { MEDIACONVERT_ROLE_ARN: 'arn:r', MEDIACONVERT_WEBHOOK_SECRET: 'abc123' };
const make = (env: Partial<typeof ENV> = {}, prisma: object = {}) => {
  // env.ts nạp .env thật lúc import → luôn gán rõ ('' = không đặt).
  vi.stubEnv('S3_VIDEO_BUCKET', 'vb');
  for (const [name, value] of Object.entries({ ...ENV, ...env })) vi.stubEnv(name, value);
  return new HlsService(prisma as PrismaService, {} as MediaConvertGateway);
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('HlsService — MediaConvert bắt buộc', () => {
  it('không đặt biến nào → lỗi lúc khởi tạo', () => {
    expect(() => make({ MEDIACONVERT_ROLE_ARN: '', MEDIACONVERT_WEBHOOK_SECRET: '' })).toThrow(
      'Thiếu biến môi trường MEDIACONVERT_ROLE_ARN',
    );
  });

  it.each(Object.keys(ENV) as (keyof typeof ENV)[])('thiếu %s → lỗi lúc khởi tạo', (name) => {
    expect(() => make({ [name]: '' })).toThrow(`Thiếu biến môi trường ${name}`);
  });
});

describe('HlsService.verifySecret', () => {
  it('đúng → true; sai / thiếu / khác độ dài → false', () => {
    const hls = make();
    expect(hls.verifySecret('abc123')).toBe(true);
    expect(hls.verifySecret('abc124')).toBe(false);
    expect(hls.verifySecret('abc')).toBe(false);
    expect(hls.verifySecret(undefined)).toBe(false);
  });
});

describe('HlsService.applyJobState', () => {
  type Row = { id: string; status: string; hlsJobId: string | null; hlsKey: string | null };
  const after = async (row: Partial<Row>, status: string) => {
    const asset: Row = { id: 'a1', status: 'processing', hlsJobId: 'job1', hlsKey: null, ...row };
    const prisma = {
      asset: {
        findUnique: () => Promise.resolve({ id: asset.id }),
        updateMany: ({ where, data }: { where: Partial<Row>; data: Partial<Row> }) => {
          const hit = Object.entries(where).every(([k, v]) => asset[k as keyof Row] === v);
          if (hit) Object.assign(asset, data);
          return Promise.resolve({ count: hit ? 1 : 0 });
        },
      },
    };
    await make({}, prisma).applyJobState('job1', status);
    return asset;
  };

  it('xong → ready kèm playlist', async () => {
    expect(await after({}, 'COMPLETE')).toMatchObject({ status: 'ready', hlsKey: 'hls/a1/index.m3u8' });
  });

  it.each(['ERROR', 'CANCELED'])('%s → failed, bỏ mã job', async (status) => {
    expect(await after({}, status)).toMatchObject({ status: 'failed', hlsJobId: null, hlsKey: null });
  });

  it('đang chạy → giữ nguyên', async () => {
    expect(await after({}, 'PROGRESSING')).toMatchObject({ status: 'processing', hlsJobId: 'job1' });
  });

  it.each(['COMPLETE', 'ERROR'])('%s tới khi video không còn chờ xử lý → không đổi gì', async (status) => {
    expect(await after({ status: 'ready' }, status)).toEqual({ id: 'a1', status: 'ready', hlsJobId: 'job1', hlsKey: null });
  });
});

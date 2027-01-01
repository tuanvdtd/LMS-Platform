import { timingSafeEqual } from 'node:crypto';
import { Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import type { Mp4Size } from '../assets/file-check.js';
import { requireEnv } from '../env.js';
import { PrismaService } from '../infra/prisma.service.js';
import { hlsPlaylistKey, jobSettings } from './hls-job.js';
import { MediaConvertGateway } from './mediaconvert.gateway.js';

const RECONCILE_INTERVAL_MS = 10 * 60_000;

@Injectable()
export class HlsService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(HlsService.name);
  private readonly roleArn = requireEnv('MEDIACONVERT_ROLE_ARN');
  private readonly webhookSecret = requireEnv('MEDIACONVERT_WEBHOOK_SECRET');
  private readonly bucket = requireEnv('S3_VIDEO_BUCKET');
  private timer: NodeJS.Timeout | undefined;
  private reconciling = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: MediaConvertGateway,
  ) {}

  async submit(asset: { id: string; storageKey: string }, size: Pick<Mp4Size, 'height' | 'hasAudio'>): Promise<string> {
    return this.gateway.createJob(
      jobSettings({
        roleArn: this.roleArn,
        bucket: this.bucket,
        inputKey: asset.storageKey,
        assetId: asset.id,
        height: size.height,
        hasAudio: size.hasAudio,
      }),
    );
  }

  verifySecret(given: string | undefined): boolean {
    if (!given) return false;
    const a = Buffer.from(given);
    const b = Buffer.from(this.webhookSecret);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  // Dùng chung cho webhook, đối soát. Chỉ đụng asset đang processing → sự kiện lặp / tới muộn không đổi gì.
  async applyJobState(jobId: string, status: string): Promise<void> {
    const pending = { hlsJobId: jobId, status: 'processing' as const };
    if (status === 'COMPLETE') {
      const asset = await this.prisma.asset.findUnique({ where: { hlsJobId: jobId }, select: { id: true } });
      if (!asset) return;
      await this.prisma.asset.updateMany({ where: pending, data: { hlsKey: hlsPlaylistKey(asset.id), status: 'ready' } });
      return;
    }
    if (status !== 'ERROR' && status !== 'CANCELED') return;
    const { count } = await this.prisma.asset.updateMany({ where: pending, data: { status: 'failed', hlsJobId: null } });
    if (count > 0) Sentry.captureMessage(`MediaConvert job ${jobId} ${status}`, 'error');
  }

  // Bù webhook bị mất: chạy nền lúc khởi động (máy tắt > 24h, tunnel tắt) và lặp mỗi 10 phút khi app đang chạy
  // (EventBridge không retry hầu hết lỗi 4xx → không lặp thì asset kẹt processing tới lần khởi động sau).
  // Test e2e chạy trên DB dùng chung: tự đối soát sẽ hỏi MediaConvert thật về job của asset thật.
  onApplicationBootstrap() {
    if (process.env.NODE_ENV === 'test') return;
    this.reconcileInBackground();
    this.timer = setInterval(() => this.reconcileInBackground(), RECONCILE_INTERVAL_MS).unref();
  }

  onApplicationShutdown() {
    clearInterval(this.timer);
  }

  // Không chặn app; lượt trước chưa xong thì bỏ qua tick này để không chạy chồng.
  private reconcileInBackground() {
    if (this.reconciling) return;
    this.reconciling = true;
    this.reconcile()
      .catch((err: unknown) => {
        this.logger.error(`Đối soát job HLS lỗi: ${String(err)}`);
        Sentry.captureException(err);
      })
      .finally(() => {
        this.reconciling = false;
      });
  }

  // Một job lỗi không chặn các asset sau. Job không còn trên MediaConvert → coi như ERROR.
  async reconcile(): Promise<void> {
    const rows = await this.prisma.asset.findMany({
      where: { hlsJobId: { not: null }, hlsKey: null },
      select: { hlsJobId: true },
    });
    for (const { hlsJobId } of rows) {
      try {
        const status = await this.gateway.getJob(hlsJobId!);
        await this.applyJobState(hlsJobId!, status ?? 'ERROR');
      } catch (err) {
        this.logger.error(`Đối soát job ${hlsJobId} lỗi: ${String(err)}`);
        Sentry.captureException(err);
      }
    }
  }
}

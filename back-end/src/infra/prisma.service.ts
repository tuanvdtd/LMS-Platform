import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    // Mặc định của Prisma (chờ 2s, chạy 5s) quá sát khi chạy từ máy ở xa DB, mỗi query tốn khoảng 80ms.
    super({ transactionOptions: { maxWait: 5_000, timeout: 10_000 } });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

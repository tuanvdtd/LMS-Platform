import { Controller, Get, Header } from '@nestjs/common';
import { Public } from '../auth/decorators.js';
import { PAYOUT_MIN_VND, RevenueService } from './revenue.service.js';

@Public()
@Controller('revenue')
export class PublicRevenueController {
  constructor(private readonly revenue: RevenueService) {}

  @Get('terms')
  @Header('Cache-Control', 'public, max-age=60')
  async terms() {
    const { sharePct } = await this.revenue.getSharePct();
    return { sharePct, payoutMinVnd: PAYOUT_MIN_VND };
  }
}

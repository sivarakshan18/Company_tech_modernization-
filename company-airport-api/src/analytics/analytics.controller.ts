import { Controller, Get, Query } from '@nestjs/common';

import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  overview() {
    return this.analyticsService.overview();
  }

  /** `?keys=avg_delivery_velocity,on_time_delivery_rate` — omit for every active metric. */
  @Get('trends')
  trends(@Query('keys') keys?: string) {
    const parsed = keys
      ?.split(',')
      .map((key) => key.trim())
      .filter(Boolean);
    return this.analyticsService.trends(parsed);
  }
}

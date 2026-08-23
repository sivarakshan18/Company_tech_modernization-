import { Controller, Get, Query } from '@nestjs/common';

import { FeaturesService } from './features.service';

@Controller('features')
export class FeaturesController {
  constructor(private readonly featuresService: FeaturesService) {}

  @Get()
  findAll(@Query('q') q?: string) {
    return this.featuresService.findAll(q);
  }
}

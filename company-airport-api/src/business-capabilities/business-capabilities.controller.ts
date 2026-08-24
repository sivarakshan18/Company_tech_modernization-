import { Controller, Get } from '@nestjs/common';

import { BusinessCapabilitiesService } from './business-capabilities.service';

@Controller('business-capabilities')
export class BusinessCapabilitiesController {
  constructor(
    private readonly businessCapabilitiesService: BusinessCapabilitiesService,
  ) {}

  @Get()
  findAll() {
    return this.businessCapabilitiesService.findAll();
  }
}

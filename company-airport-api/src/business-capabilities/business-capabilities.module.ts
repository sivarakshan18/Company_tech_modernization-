import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { BusinessCapabilitiesController } from './business-capabilities.controller';
import { BusinessCapabilitiesService } from './business-capabilities.service';

@Module({
  imports: [PrismaModule],
  controllers: [BusinessCapabilitiesController],
  providers: [BusinessCapabilitiesService],
})
export class BusinessCapabilitiesModule {}

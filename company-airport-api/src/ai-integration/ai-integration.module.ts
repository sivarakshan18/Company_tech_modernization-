import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { AiBatchService } from './ai-batch.service';
import { AiClientService } from './ai-client.service';

@Module({
  imports: [PrismaModule],
  providers: [AiClientService, AiBatchService],
  exports: [AiClientService],
})
export class AiIntegrationModule {}

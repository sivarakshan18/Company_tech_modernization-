import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { ProjectsModule } from '../projects/projects.module';
import { TechnologiesModule } from '../technologies/technologies.module';
import { ExportController } from './export.controller';
import { ExportService } from './export.service';

@Module({
  imports: [PrismaModule, ProjectsModule, TechnologiesModule],
  controllers: [ExportController],
  providers: [ExportService],
})
export class ExportModule {}

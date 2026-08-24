import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { EmployeesModule } from './employees/employees.module';
import { ProjectsModule } from './projects/projects.module';
import { TechnologiesModule } from './technologies/technologies.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiIntegrationModule } from './ai-integration/ai-integration.module';
import { BusinessCapabilitiesModule } from './business-capabilities/business-capabilities.module';
import { FeaturesModule } from './features/features.module';
import { ExportModule } from './export/export.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    EmployeesModule,
    ProjectsModule,
    TechnologiesModule,
    AnalyticsModule,
    BusinessCapabilitiesModule,
    FeaturesModule,
    ExportModule,
    AiIntegrationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

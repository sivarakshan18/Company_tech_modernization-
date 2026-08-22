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

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    EmployeesModule,
    ProjectsModule,
    TechnologiesModule,
    AnalyticsModule,
    AiIntegrationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

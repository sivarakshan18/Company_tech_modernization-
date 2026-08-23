import { Controller, Get, Header } from '@nestjs/common';

import { ExportService } from './export.service';

/**
 * CSV extracts for Power BI's Web connector.
 *
 * Each route sets Content-Disposition so a browser download names the file sensibly;
 * Power BI ignores it and reads the body directly.
 */
@Controller('export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('projects.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="projects.csv"')
  async projects() {
    return this.exportService.projectsCsv();
  }

  @Get('technologies.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="technologies.csv"')
  async technologies() {
    return this.exportService.technologiesCsv();
  }

  @Get('skill-gaps.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="skill-gaps.csv"')
  async skillGaps() {
    return this.exportService.skillGapsCsv();
  }

  @Get('features.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="features.csv"')
  async features() {
    return this.exportService.featuresCsv();
  }

  @Get('employee-skills.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="employee-skills.csv"')
  async employeeSkills() {
    return this.exportService.employeeSkillsCsv();
  }
}

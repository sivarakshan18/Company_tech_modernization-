import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  BadRequestException,
} from '@nestjs/common';

import { isValidProjectStatus } from './dto/update-project-status.dto';
import type { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll() {
    return this.projectsService.findAll();
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: UpdateProjectStatusDto) {
    if (!isValidProjectStatus(body?.status)) {
      throw new BadRequestException(
        'body.status must be a valid ProjectStatus',
      );
    }
    return this.projectsService.updateStatus(id, body);
  }
}

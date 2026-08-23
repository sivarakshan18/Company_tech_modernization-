import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  BadRequestException,
} from '@nestjs/common';

import { isValidProjectStatus } from './dto/update-project-status.dto';
import type { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import { isValidReplaceTechnology } from './dto/replace-technology.dto';
import type { ReplaceTechnologyDto } from './dto/replace-technology.dto';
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

  /** Modernization action — swap a technology on this project for another. */
  @Post(':id/technologies')
  replaceTechnology(
    @Param('id') id: string,
    @Body() body: ReplaceTechnologyDto,
  ) {
    if (!isValidReplaceTechnology(body)) {
      throw new BadRequestException(
        'body must contain distinct currentTechnologyId and replacementTechnologyId strings',
      );
    }
    return this.projectsService.replaceTechnology(id, body);
  }
}

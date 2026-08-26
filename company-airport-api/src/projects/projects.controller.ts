import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  BadRequestException,
} from '@nestjs/common';

import { isValidCreateProject } from './dto/create-project.dto';
import type { CreateProjectDto } from './dto/create-project.dto';
import { isValidProjectProgress } from './dto/update-project-progress.dto';
import type { UpdateProjectProgressDto } from './dto/update-project-progress.dto';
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

  /** One project with the same derived intelligence the list carries. */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  /**
   * Create a project (the "+" gate). `code` is server-generated and
   * healthScore/predictedDeliveryDate are AI-owned — none are read from the body.
   */
  @Post()
  create(@Body() body: CreateProjectDto) {
    if (!isValidCreateProject(body)) {
      throw new BadRequestException(
        'body must contain name, priority, valid start/target dates (target >= start) and an integer businessCriticalityRating 1..5',
      );
    }
    return this.projectsService.create(body);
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

  /**
   * Record work done — the only write path to `completionPct` after creation.
   *
   * Deliberately separate from the status route: completion is a measurement, status is a
   * judgement, and only the latter carries an append-only history row.
   */
  @Patch(':id/progress')
  updateProgress(
    @Param('id') id: string,
    @Body() body: UpdateProjectProgressDto,
  ) {
    if (!isValidProjectProgress(body)) {
      throw new BadRequestException(
        'body.completionPct must be a number between 0 and 100',
      );
    }
    return this.projectsService.updateProgress(id, body);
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

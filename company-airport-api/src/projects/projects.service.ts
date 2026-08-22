import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { UpdateProjectStatusDto } from './dto/update-project-status.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.project.findMany({
      where: { deletedAt: null },
      include: {
        projectManager: true,
        businessCapability: true,
        technologies: { include: { technology: true } },
        teamEmployees: { where: { unassignedAt: null } },
      },
      orderBy: { name: 'asc' },
    });
  }

  // Status transitions always pair the denormalized current value with an
  // append-only ProjectStatusHistory row — see CLAUDE.md's Gotchas.
  async updateStatus(id: string, dto: UpdateProjectStatusDto) {
    const existing = await this.prisma.project.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Project "${id}" not found`);
    }

    const [project] = await this.prisma.$transaction([
      this.prisma.project.update({
        where: { id },
        data: { status: dto.status },
      }),
      this.prisma.projectStatusHistory.create({
        data: {
          projectId: id,
          status: dto.status,
          note: dto.note,
          changedById: dto.changedById,
        },
      }),
    ]);

    return project;
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import type {
  AssignProjectDto,
  CreateEmployeeDto,
  UpdateEmployeeDto,
} from './dto/employee.dto';

/** The shape every employee endpoint returns — one include, so responses never diverge. */
const EMPLOYEE_INCLUDE = {
  skills: {
    orderBy: [{ proficiency: 'desc' as const }, { name: 'asc' as const }],
  },
  projectAssignments: {
    where: { unassignedAt: null },
    take: 1,
    orderBy: { assignedAt: 'desc' as const },
  },
};

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.employee.findMany({
      where: { deletedAt: null },
      include: EMPLOYEE_INCLUDE,
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findFirst({
      where: { id, deletedAt: null },
      include: EMPLOYEE_INCLUDE,
    });
    if (!employee) throw new NotFoundException(`Employee "${id}" not found`);
    return employee;
  }

  /**
   * Create, or RESURRECT.
   *
   * `email` is @unique with no soft-delete-aware partial index, so an address belonging to a
   * soft-deleted employee still occupies it. Failing with a constraint violation would
   * report a collision against a row the user cannot see or restore — so a create against a
   * deleted employee's address revives that row and applies the new values instead. Their
   * assignment history and audit trail survive, which is the whole point of soft-deleting.
   */
  async create(dto: CreateEmployeeDto) {
    const existing = await this.prisma.employee.findUnique({
      where: { email: dto.email },
    });
    if (existing && existing.deletedAt === null) {
      throw new BadRequestException(`Email "${dto.email}" is already in use`);
    }
    if (dto.projectId) await this.assertProjectExists(dto.projectId);

    const scalars = {
      name: dto.name,
      email: dto.email,
      department: dto.department,
      team: dto.team,
      role: dto.role,
      experienceYears: dto.experienceYears,
      isAvailableForAssignment: dto.isAvailableForAssignment ?? true,
      avatarUrl: dto.avatarUrl ?? null,
    };

    const id = existing
      ? (
          await this.prisma.$transaction([
            this.prisma.employee.update({
              where: { id: existing.id },
              data: { ...scalars, deletedAt: null },
            }),
            this.prisma.employeeSkill.deleteMany({
              where: { employeeId: existing.id },
            }),
            ...(dto.skills && dto.skills.length > 0
              ? [
                  this.prisma.employeeSkill.createMany({
                    data: dto.skills.map((skill) => ({
                      employeeId: existing.id,
                      name: skill.name,
                      proficiency: skill.proficiency,
                    })),
                  }),
                ]
              : []),
          ])
        )[0].id
      : (
          await this.prisma.employee.create({
            data: {
              ...scalars,
              skills: dto.skills?.length
                ? {
                    create: dto.skills.map((skill) => ({
                      name: skill.name,
                      proficiency: skill.proficiency,
                    })),
                  }
                : undefined,
            },
          })
        ).id;

    if (dto.projectId) {
      await this.assignToProject(id, {
        projectId: dto.projectId,
        roleOnProject: dto.roleOnProject,
      });
    }

    return this.findOne(id);
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    await this.findOne(id);

    if (dto.email) {
      const clash = await this.prisma.employee.findUnique({
        where: { email: dto.email },
      });
      if (clash && clash.id !== id && clash.deletedAt === null) {
        throw new BadRequestException(`Email "${dto.email}" is already in use`);
      }
    }
    if (dto.projectId) await this.assertProjectExists(dto.projectId);

    const data: Record<string, unknown> = {};
    for (const key of [
      'name',
      'email',
      'department',
      'team',
      'role',
      'experienceYears',
      'isAvailableForAssignment',
    ] as const) {
      if (dto[key] !== undefined) data[key] = dto[key];
    }
    if (dto.avatarUrl !== undefined) data.avatarUrl = dto.avatarUrl ?? null;

    await this.prisma.$transaction([
      ...(Object.keys(data).length > 0
        ? [this.prisma.employee.update({ where: { id }, data })]
        : []),
      // Skills are REPLACED rather than merged: the editor sends the whole set, so a
      // removed skill has to disappear. @@unique([employeeId, name]) makes a partial
      // upsert the more error-prone option here.
      ...(dto.skills !== undefined
        ? [
            this.prisma.employeeSkill.deleteMany({ where: { employeeId: id } }),
            ...(dto.skills.length > 0
              ? [
                  this.prisma.employeeSkill.createMany({
                    data: dto.skills.map((skill) => ({
                      employeeId: id,
                      name: skill.name,
                      proficiency: skill.proficiency,
                    })),
                  }),
                ]
              : []),
          ]
        : []),
    ]);

    // projectId is tri-state: absent leaves staffing alone, a string re-staffs, and an
    // explicit null takes them off whatever they are on.
    if (dto.projectId) {
      await this.assignToProject(id, {
        projectId: dto.projectId,
        roleOnProject: dto.roleOnProject,
      });
    } else if (dto.projectId === null) {
      await this.unassignAll(id);
    }

    return this.findOne(id);
  }

  /**
   * SOFT delete, always.
   *
   * ProjectEmployee and ProjectStatusHistory hold Restrict/SetNull foreign keys, so a hard
   * delete either throws or silently blanks an audit row. Clearing the active assignments at
   * the same time keeps "who is on this project" honest the moment someone leaves.
   */
  async remove(id: string) {
    await this.findOne(id);
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.projectEmployee.updateMany({
        where: { employeeId: id, unassignedAt: null },
        data: { unassignedAt: now },
      }),
      this.prisma.employee.update({
        where: { id },
        data: { deletedAt: now, isAvailableForAssignment: false },
      }),
    ]);
    return { id, deletedAt: now };
  }

  /**
   * Staff an employee onto a project.
   *
   * An UPSERT, not a create: ProjectEmployee's primary key is the (projectId, employeeId)
   * pair, so someone returning to a project they previously left has a row already and a
   * create would violate the key. Re-staffing clears `unassignedAt` on the existing row.
   * The scene shows one project per employee, so any other active assignment is closed
   * first — otherwise `projectAssignments[0]` becomes an arbitrary pick between two.
   */
  async assignToProject(id: string, dto: AssignProjectDto) {
    await this.findOne(id);
    await this.assertProjectExists(dto.projectId);

    await this.prisma.$transaction([
      this.prisma.projectEmployee.updateMany({
        where: {
          employeeId: id,
          unassignedAt: null,
          projectId: { not: dto.projectId },
        },
        data: { unassignedAt: new Date() },
      }),
      this.prisma.projectEmployee.upsert({
        where: {
          projectId_employeeId: { projectId: dto.projectId, employeeId: id },
        },
        create: {
          projectId: dto.projectId,
          employeeId: id,
          roleOnProject: dto.roleOnProject ?? null,
        },
        update: {
          unassignedAt: null,
          assignedAt: new Date(),
          roleOnProject: dto.roleOnProject ?? null,
        },
      }),
    ]);

    return this.findOne(id);
  }

  async unassignAll(id: string) {
    await this.findOne(id);
    await this.prisma.projectEmployee.updateMany({
      where: { employeeId: id, unassignedAt: null },
      data: { unassignedAt: new Date() },
    });
    return this.findOne(id);
  }

  private async assertProjectExists(projectId: string) {
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, deletedAt: null },
    });
    if (!project)
      throw new NotFoundException(`Project "${projectId}" not found`);
  }
}

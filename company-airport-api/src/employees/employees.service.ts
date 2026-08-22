import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.employee.findMany({
      where: { deletedAt: null },
      include: {
        projectAssignments: {
          where: { unassignedAt: null },
          take: 1,
          orderBy: { assignedAt: 'desc' },
        },
      },
      orderBy: { name: 'asc' },
    });
  }
}

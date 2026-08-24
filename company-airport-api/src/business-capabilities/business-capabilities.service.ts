import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BusinessCapabilitiesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * The business/product areas a project can serve. Read-only: capabilities are
   * seeded/curated, not user-created — the create-project form only picks one.
   */
  findAll() {
    return this.prisma.businessCapability.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true, description: true },
    });
  }
}

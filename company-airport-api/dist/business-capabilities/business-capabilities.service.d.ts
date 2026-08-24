import { PrismaService } from '../prisma/prisma.service';
export declare class BusinessCapabilitiesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
    }[]>;
}

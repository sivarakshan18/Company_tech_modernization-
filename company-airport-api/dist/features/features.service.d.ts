import { PrismaService } from '../prisma/prisma.service';
export declare class FeaturesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(query?: string): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
        project: {
            name: string;
            id: string;
            code: string;
        };
        technologies: ({
            technology: {
                name: string;
                id: string;
                version: string;
            };
        } & {
            createdAt: Date;
            technologyId: string;
            featureId: string;
        })[];
        ownerEmployee: {
            name: string;
            email: string;
            team: string;
            role: string;
            id: string;
        } | null;
    } & {
        name: string;
        projectId: string;
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        slug: string;
        docUrl: string | null;
        reusabilityStatus: import("../generated/prisma/enums").FeatureReusability;
        ownerEmployeeId: string | null;
    })[]>;
}

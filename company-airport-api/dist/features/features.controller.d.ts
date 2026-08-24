import { FeaturesService } from './features.service';
export declare class FeaturesController {
    private readonly featuresService;
    constructor(featuresService: FeaturesService);
    findAll(q?: string): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
        project: {
            id: string;
            name: string;
            code: string;
        };
        technologies: ({
            technology: {
                id: string;
                name: string;
                version: string;
            };
        } & {
            createdAt: Date;
            featureId: string;
            technologyId: string;
        })[];
        ownerEmployee: {
            id: string;
            name: string;
            email: string;
            team: string;
            role: string;
        } | null;
    } & {
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        projectId: string;
        docUrl: string | null;
        reusabilityStatus: import("../generated/prisma/enums").FeatureReusability;
        ownerEmployeeId: string | null;
    })[]>;
}

import { FeaturesService } from './features.service';
export declare class FeaturesController {
    private readonly featuresService;
    constructor(featuresService: FeaturesService);
    findAll(q?: string): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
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

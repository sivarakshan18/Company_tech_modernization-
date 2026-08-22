import { TechnologiesService } from './technologies.service';
export declare class TechnologiesController {
    private readonly technologiesService;
    constructor(technologiesService: TechnologiesService);
    findAll(): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
        recommendationsAsCurrent: {
            id: string;
            createdAt: Date;
            status: import("../generated/prisma/enums").RecommendationStatus;
            currentTechnologyId: string;
            recommendedTechnologyId: string;
            rationale: string | null;
            confidenceScore: number | null;
            resolvedAt: Date | null;
        }[];
    } & {
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        version: string;
        category: import("../generated/prisma/enums").TechCategory;
        logoUrl: string | null;
        isModern: boolean;
        modernizationScore: number;
        healthPct: number;
        lifecycleState: import("../generated/prisma/enums").TechLifecycleState;
        securityRating: number;
        reliabilityScore: number;
        modernizationReadiness: import("../generated/prisma/enums").ModernizationReadiness;
    })[]>;
}

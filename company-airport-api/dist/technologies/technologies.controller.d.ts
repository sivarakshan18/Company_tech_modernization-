import { TechnologiesService } from './technologies.service';
export declare class TechnologiesController {
    private readonly technologiesService;
    constructor(technologiesService: TechnologiesService);
    findAll(): Promise<{
        risk: import("./tech-risk").TechRisk;
        projectCount: number;
        duplicate: {
            isDuplicate: boolean;
            versionsInUse: number;
        };
        projects: {
            projectId: string;
            createdAt: Date;
            technologyId: string;
        }[];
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
        name: string;
        id: string;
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
        eolDate: Date | null;
        latestVersion: string | null;
    }[]>;
}

import { TechnologiesService } from './technologies.service';
export declare class TechnologiesController {
    private readonly technologiesService;
    constructor(technologiesService: TechnologiesService);
    findAll(): Promise<{
        risk: import("./tech-risk").TechRisk;
        usedByProjects: {
            id: string;
            name: string;
            code: string;
            status: import("../generated/prisma/enums").ProjectStatus;
            projectType: import("../generated/prisma/enums").ProjectType | null;
            completionPct: number;
        }[];
        projectCount: number;
        duplicate: {
            isDuplicate: boolean;
            versionsInUse: number;
        };
        projects: ({
            project: {
                id: string;
                name: string;
                code: string;
                status: import("../generated/prisma/enums").ProjectStatus;
                projectType: import("../generated/prisma/enums").ProjectType | null;
                completionPct: number;
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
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
        eolDate: Date | null;
        latestVersion: string | null;
    }[]>;
}

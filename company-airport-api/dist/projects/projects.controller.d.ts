import type { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import { ProjectsService } from './projects.service';
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    findAll(): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
        businessCapability: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            description: string | null;
        } | null;
        projectManager: {
            id: string;
            name: string;
            email: string;
            avatarUrl: string | null;
            department: import("../generated/prisma/enums").Department;
            team: string;
            role: string;
            skills: string[];
            experienceYears: number;
            isAvailableForAssignment: boolean;
            deletedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        technologies: ({
            technology: {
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
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
        teamEmployees: {
            projectId: string;
            employeeId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
        }[];
    } & {
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        startDate: Date;
        targetDate: Date;
        actualDeliveryDate: Date | null;
        predictedDeliveryDate: Date | null;
        completionPct: number;
        healthScore: number;
        businessCriticalityRating: number;
        projectManagerId: string | null;
        businessCapabilityId: string | null;
    })[]>;
    updateStatus(id: string, body: UpdateProjectStatusDto): Promise<{
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        startDate: Date;
        targetDate: Date;
        actualDeliveryDate: Date | null;
        predictedDeliveryDate: Date | null;
        completionPct: number;
        healthScore: number;
        businessCriticalityRating: number;
        projectManagerId: string | null;
        businessCapabilityId: string | null;
    }>;
}

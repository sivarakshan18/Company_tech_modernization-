import type { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import type { ReplaceTechnologyDto } from './dto/replace-technology.dto';
import { ProjectsService } from './projects.service';
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    findAll(): Promise<{
        skillGap: import("./skill-gap").SkillGap;
        readiness: import("./readiness").Readiness;
        businessCapability: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            slug: string;
        } | null;
        projectManager: {
            name: string;
            email: string;
            department: import("../generated/prisma/enums").Department;
            team: string;
            role: string;
            experienceYears: number;
            isAvailableForAssignment: boolean;
            avatarUrl: string | null;
            id: string;
            deletedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        technologies: ({
            technology: {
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
            };
        } & {
            projectId: string;
            createdAt: Date;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    name: string;
                    proficiency: number;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                }[];
            } & {
                name: string;
                email: string;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                avatarUrl: string | null;
                id: string;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
        })[];
        name: string;
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        description: string | null;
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
    }[]>;
    updateStatus(id: string, body: UpdateProjectStatusDto): Promise<{
        name: string;
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        description: string | null;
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
    replaceTechnology(id: string, body: ReplaceTechnologyDto): Promise<{
        skillGap: import("./skill-gap").SkillGap;
        readiness: import("./readiness").Readiness;
        businessCapability: {
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            slug: string;
        } | null;
        projectManager: {
            name: string;
            email: string;
            department: import("../generated/prisma/enums").Department;
            team: string;
            role: string;
            experienceYears: number;
            isAvailableForAssignment: boolean;
            avatarUrl: string | null;
            id: string;
            deletedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        technologies: ({
            technology: {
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
            };
        } & {
            projectId: string;
            createdAt: Date;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    name: string;
                    proficiency: number;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                }[];
            } & {
                name: string;
                email: string;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                avatarUrl: string | null;
                id: string;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
        })[];
        name: string;
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        description: string | null;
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

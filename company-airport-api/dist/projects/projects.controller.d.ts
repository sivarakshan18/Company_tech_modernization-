import type { CreateProjectDto } from './dto/create-project.dto';
import type { UpdateProjectProgressDto } from './dto/update-project-progress.dto';
import type { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import type { ReplaceTechnologyDto } from './dto/replace-technology.dto';
import { ProjectsService } from './projects.service';
export declare class ProjectsController {
    private readonly projectsService;
    constructor(projectsService: ProjectsService);
    findAll(): Promise<{
        skillGap: import("./skill-gap").SkillGap;
        readiness: import("./readiness").Readiness;
        velocity: import("./velocity").Velocity;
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
                eolDate: Date | null;
                latestVersion: string | null;
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                    proficiency: number;
                }[];
            } & {
                id: string;
                name: string;
                email: string;
                avatarUrl: string | null;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
        })[];
        statusHistory: ({
            changedBy: {
                name: string;
            } | null;
        } & {
            id: string;
            status: import("../generated/prisma/enums").ProjectStatus;
            projectId: string;
            note: string | null;
            changedAt: Date;
            changedById: string | null;
        })[];
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        projectType: import("../generated/prisma/enums").ProjectType | null;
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
    findOne(id: string): Promise<{
        skillGap: import("./skill-gap").SkillGap;
        readiness: import("./readiness").Readiness;
        velocity: import("./velocity").Velocity;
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
                eolDate: Date | null;
                latestVersion: string | null;
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                    proficiency: number;
                }[];
            } & {
                id: string;
                name: string;
                email: string;
                avatarUrl: string | null;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
        })[];
        statusHistory: ({
            changedBy: {
                name: string;
            } | null;
        } & {
            id: string;
            status: import("../generated/prisma/enums").ProjectStatus;
            projectId: string;
            note: string | null;
            changedAt: Date;
            changedById: string | null;
        })[];
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        projectType: import("../generated/prisma/enums").ProjectType | null;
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
    create(body: CreateProjectDto): Promise<{
        skillGap: import("./skill-gap").SkillGap;
        readiness: import("./readiness").Readiness;
        velocity: import("./velocity").Velocity;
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
                eolDate: Date | null;
                latestVersion: string | null;
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                    proficiency: number;
                }[];
            } & {
                id: string;
                name: string;
                email: string;
                avatarUrl: string | null;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
        })[];
        statusHistory: ({
            changedBy: {
                name: string;
            } | null;
        } & {
            id: string;
            status: import("../generated/prisma/enums").ProjectStatus;
            projectId: string;
            note: string | null;
            changedAt: Date;
            changedById: string | null;
        })[];
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        projectType: import("../generated/prisma/enums").ProjectType | null;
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
    updateStatus(id: string, body: UpdateProjectStatusDto): Promise<{
        skillGap: import("./skill-gap").SkillGap;
        readiness: import("./readiness").Readiness;
        velocity: import("./velocity").Velocity;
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
                eolDate: Date | null;
                latestVersion: string | null;
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                    proficiency: number;
                }[];
            } & {
                id: string;
                name: string;
                email: string;
                avatarUrl: string | null;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
        })[];
        statusHistory: ({
            changedBy: {
                name: string;
            } | null;
        } & {
            id: string;
            status: import("../generated/prisma/enums").ProjectStatus;
            projectId: string;
            note: string | null;
            changedAt: Date;
            changedById: string | null;
        })[];
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        projectType: import("../generated/prisma/enums").ProjectType | null;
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
    updateProgress(id: string, body: UpdateProjectProgressDto): Promise<{
        skillGap: import("./skill-gap").SkillGap;
        readiness: import("./readiness").Readiness;
        velocity: import("./velocity").Velocity;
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
                eolDate: Date | null;
                latestVersion: string | null;
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                    proficiency: number;
                }[];
            } & {
                id: string;
                name: string;
                email: string;
                avatarUrl: string | null;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
        })[];
        statusHistory: ({
            changedBy: {
                name: string;
            } | null;
        } & {
            id: string;
            status: import("../generated/prisma/enums").ProjectStatus;
            projectId: string;
            note: string | null;
            changedAt: Date;
            changedById: string | null;
        })[];
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        projectType: import("../generated/prisma/enums").ProjectType | null;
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
        velocity: import("./velocity").Velocity;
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
                eolDate: Date | null;
                latestVersion: string | null;
            };
        } & {
            createdAt: Date;
            projectId: string;
            technologyId: string;
        })[];
        teamEmployees: ({
            employee: {
                skills: {
                    id: string;
                    name: string;
                    createdAt: Date;
                    updatedAt: Date;
                    employeeId: string;
                    proficiency: number;
                }[];
            } & {
                id: string;
                name: string;
                email: string;
                avatarUrl: string | null;
                department: import("../generated/prisma/enums").Department;
                team: string;
                role: string;
                experienceYears: number;
                isAvailableForAssignment: boolean;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
        })[];
        statusHistory: ({
            changedBy: {
                name: string;
            } | null;
        } & {
            id: string;
            status: import("../generated/prisma/enums").ProjectStatus;
            projectId: string;
            note: string | null;
            changedAt: Date;
            changedById: string | null;
        })[];
        id: string;
        name: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        code: string;
        status: import("../generated/prisma/enums").ProjectStatus;
        priority: import("../generated/prisma/enums").Priority;
        projectType: import("../generated/prisma/enums").ProjectType | null;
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

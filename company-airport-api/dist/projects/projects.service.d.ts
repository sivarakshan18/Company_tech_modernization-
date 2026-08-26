import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectProgressDto } from './dto/update-project-progress.dto';
import { UpdateProjectStatusDto } from './dto/update-project-status.dto';
import { ReplaceTechnologyDto } from './dto/replace-technology.dto';
export declare class ProjectsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    create(dto: CreateProjectDto): Promise<{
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
    private generateProjectCode;
    private dedupeFeatureSlug;
    updateStatus(id: string, dto: UpdateProjectStatusDto): Promise<{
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
    updateProgress(id: string, dto: UpdateProjectProgressDto): Promise<{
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
    private enriched;
    replaceTechnology(id: string, dto: ReplaceTechnologyDto): Promise<{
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

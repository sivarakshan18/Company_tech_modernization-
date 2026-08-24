import { PrismaService } from '../prisma/prisma.service';
import type { AssignProjectDto, CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
export declare class EmployeesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
        skills: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
            proficiency: number;
        }[];
        projectAssignments: {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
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
    })[]>;
    findOne(id: string): Promise<{
        skills: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
            proficiency: number;
        }[];
        projectAssignments: {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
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
    }>;
    create(dto: CreateEmployeeDto): Promise<{
        skills: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
            proficiency: number;
        }[];
        projectAssignments: {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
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
    }>;
    update(id: string, dto: UpdateEmployeeDto): Promise<{
        skills: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
            proficiency: number;
        }[];
        projectAssignments: {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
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
    }>;
    remove(id: string): Promise<{
        id: string;
        deletedAt: Date;
    }>;
    assignToProject(id: string, dto: AssignProjectDto): Promise<{
        skills: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
            proficiency: number;
        }[];
        projectAssignments: {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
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
    }>;
    unassignAll(id: string): Promise<{
        skills: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
            proficiency: number;
        }[];
        projectAssignments: {
            employeeId: string;
            projectId: string;
            assignedAt: Date;
            unassignedAt: Date | null;
            roleOnProject: string | null;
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
    }>;
    private assertProjectExists;
}

import { PrismaService } from '../prisma/prisma.service';
import type { AssignProjectDto, CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
export declare class EmployeesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
        skills: {
            name: string;
            proficiency: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
        }[];
        projectAssignments: {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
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
    })[]>;
    findOne(id: string): Promise<{
        skills: {
            name: string;
            proficiency: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
        }[];
        projectAssignments: {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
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
    }>;
    create(dto: CreateEmployeeDto): Promise<{
        skills: {
            name: string;
            proficiency: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
        }[];
        projectAssignments: {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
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
    }>;
    update(id: string, dto: UpdateEmployeeDto): Promise<{
        skills: {
            name: string;
            proficiency: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
        }[];
        projectAssignments: {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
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
    }>;
    remove(id: string): Promise<{
        id: string;
        deletedAt: Date;
    }>;
    assignToProject(id: string, dto: AssignProjectDto): Promise<{
        skills: {
            name: string;
            proficiency: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
        }[];
        projectAssignments: {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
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
    }>;
    unassignAll(id: string): Promise<{
        skills: {
            name: string;
            proficiency: number;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            employeeId: string;
        }[];
        projectAssignments: {
            projectId: string;
            roleOnProject: string | null;
            employeeId: string;
            unassignedAt: Date | null;
            assignedAt: Date;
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
    }>;
    private assertProjectExists;
}

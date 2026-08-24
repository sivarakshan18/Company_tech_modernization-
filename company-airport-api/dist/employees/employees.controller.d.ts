import type { AssignProjectDto, CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { EmployeesService } from './employees.service';
export declare class EmployeesController {
    private readonly employeesService;
    constructor(employeesService: EmployeesService);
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
    create(body: CreateEmployeeDto): Promise<{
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
    update(id: string, body: UpdateEmployeeDto): Promise<{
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
    assign(id: string, body: AssignProjectDto): Promise<{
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
    unassign(id: string): Promise<{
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
}

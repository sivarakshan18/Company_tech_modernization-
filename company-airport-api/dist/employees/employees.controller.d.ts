import type { AssignProjectDto, CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { EmployeesService } from './employees.service';
export declare class EmployeesController {
    private readonly employeesService;
    constructor(employeesService: EmployeesService);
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
    create(body: CreateEmployeeDto): Promise<{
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
    update(id: string, body: UpdateEmployeeDto): Promise<{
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
    assign(id: string, body: AssignProjectDto): Promise<{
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
    unassign(id: string): Promise<{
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
}

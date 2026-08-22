import { EmployeesService } from './employees.service';
export declare class EmployeesController {
    private readonly employeesService;
    constructor(employeesService: EmployeesService);
    findAll(): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<({
        projectAssignments: {
            projectId: string;
            employeeId: string;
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
        skills: string[];
        experienceYears: number;
        isAvailableForAssignment: boolean;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
}

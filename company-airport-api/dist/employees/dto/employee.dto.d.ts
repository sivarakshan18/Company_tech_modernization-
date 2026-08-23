import { Department } from '../../generated/prisma/enums';
export declare const DEPARTMENT_VALUES: Department[];
export declare function isValidDepartment(value: unknown): value is Department;
export interface EmployeeSkillInput {
    name: string;
    proficiency: number;
}
export interface CreateEmployeeDto {
    name: string;
    email: string;
    department: Department;
    team: string;
    role: string;
    experienceYears: number;
    isAvailableForAssignment?: boolean;
    avatarUrl?: string | null;
    skills?: EmployeeSkillInput[];
    projectId?: string | null;
    roleOnProject?: string;
}
export type UpdateEmployeeDto = Partial<CreateEmployeeDto>;
export interface AssignProjectDto {
    projectId: string;
    roleOnProject?: string;
}
export declare function isValidCreateEmployee(value: unknown): value is CreateEmployeeDto;
export declare function isValidUpdateEmployee(value: unknown): value is UpdateEmployeeDto;
export declare function isValidAssignProject(value: unknown): value is AssignProjectDto;

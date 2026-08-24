import { Priority, ProjectStatus, ProjectType } from '../../generated/prisma/enums';
export declare const PROJECT_STATUS_VALUES: ProjectStatus[];
export declare const PRIORITY_VALUES: Priority[];
export declare const PROJECT_TYPE_VALUES: ProjectType[];
export interface CreateProjectFeatureInput {
    name: string;
    description?: string | null;
    technologyIds?: string[];
}
export interface CreateProjectDto {
    name: string;
    description?: string | null;
    status?: ProjectStatus;
    projectType?: ProjectType | null;
    priority: Priority;
    startDate: string;
    targetDate: string;
    businessCriticalityRating: number;
    completionPct?: number;
    businessCapabilityId?: string | null;
    projectManagerId?: string | null;
    technologyIds?: string[];
    teamEmployeeIds?: string[];
    features?: CreateProjectFeatureInput[];
}
export declare function isValidCreateProject(value: unknown): value is CreateProjectDto;

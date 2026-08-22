import { ProjectStatus } from '../../generated/prisma/enums';
export declare const PROJECT_STATUS_VALUES: ProjectStatus[];
export interface UpdateProjectStatusDto {
    status: ProjectStatus;
    note?: string;
    changedById?: string;
}
export declare function isValidProjectStatus(value: unknown): value is ProjectStatus;

import { ProjectStatus } from '../../generated/prisma/enums';

export const PROJECT_STATUS_VALUES = Object.values(
  ProjectStatus,
) as ProjectStatus[];

export interface UpdateProjectStatusDto {
  status: ProjectStatus;
  note?: string;
  changedById?: string;
}

export function isValidProjectStatus(value: unknown): value is ProjectStatus {
  return (
    typeof value === 'string' &&
    (PROJECT_STATUS_VALUES as string[]).includes(value)
  );
}

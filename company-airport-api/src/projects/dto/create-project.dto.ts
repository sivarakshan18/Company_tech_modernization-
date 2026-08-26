import {
  Priority,
  ProjectStatus,
  ProjectType,
} from '../../generated/prisma/enums';

/**
 * Manual runtime validation, matching the rest of src/projects/dto — this project
 * deliberately runs without class-validator/ValidationPipe, so the endpoint validates its
 * own body with an exported type guard and the controller throws BadRequestException.
 *
 * Fields the client may NOT supply, by design:
 *   - `code` — server-generated (`PRJ-<STEM>-NN`), never asked of the user.
 *   - `healthScore` / `predictedDeliveryDate` — AI-service-owned; a new project sits at
 *     the schema defaults (1 / null) until the next batch run picks it up.
 * They are simply never read off the body, so sending them is harmless and inert.
 */

export const PROJECT_STATUS_VALUES = Object.values(
  ProjectStatus,
) as ProjectStatus[];
export const PRIORITY_VALUES = Object.values(Priority) as Priority[];
export const PROJECT_TYPE_VALUES = Object.values(ProjectType) as ProjectType[];

export interface CreateProjectFeatureInput {
  name: string;
  description?: string | null;
  /** Optional FeatureTechnology links — must be a subset of the project's technologyIds. */
  technologyIds?: string[];
}

export interface CreateProjectDto {
  name: string;
  description?: string | null;
  /** Defaults to Planning in the service — a new project has not started delivering. */
  status?: ProjectStatus;
  /**
   * Client work vs internal product. Optional, and explicitly nullable: the form offers
   * "Unclassified", so absent, a value, and an explicit null all have to be accepted —
   * a create guard and an update guard that disagree about null is a documented trap in
   * this codebase that already shipped one unfixable 400.
   */
  projectType?: ProjectType | null;
  priority: Priority;
  /** ISO date strings; targetDate must not precede startDate. */
  startDate: string;
  targetDate: string;
  /** 1..5 — documented in the schema, enforced only here (same as skill proficiency). */
  businessCriticalityRating: number;
  /** 0..100, defaults to 0. */
  completionPct?: number;
  businessCapabilityId?: string | null;
  projectManagerId?: string | null;
  technologyIds?: string[];
  /** Optional — the expected flow creates a project with NO team and staffs it later. */
  teamEmployeeIds?: string[];
  features?: CreateProjectFeatureInput[];
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || value === null || typeof value === 'string';
}

function isOptionalId(value: unknown): boolean {
  return value === undefined || value === null || isNonEmptyString(value);
}

function isIdArray(value: unknown): value is string[] {
  if (value === undefined) return true;
  return Array.isArray(value) && value.every(isNonEmptyString);
}

function isParseableDate(value: unknown): value is string {
  return isNonEmptyString(value) && Number.isFinite(Date.parse(value));
}

function isValidFeatures(
  value: unknown,
  projectTechnologyIds: string[],
): value is CreateProjectFeatureInput[] {
  if (value === undefined) return true;
  if (!Array.isArray(value)) return false;
  return value.every((feature: unknown) => {
    if (typeof feature !== 'object' || feature === null) return false;
    const input = feature as Record<string, unknown>;
    if (!isNonEmptyString(input.name)) return false;
    if (!isOptionalString(input.description)) return false;
    if (input.technologyIds === undefined) return true;
    // A feature may only link technologies the project itself carries — anything else
    // would create a FeatureTechnology row pointing outside the project's stack.
    return (
      isIdArray(input.technologyIds) &&
      input.technologyIds.every((id) => projectTechnologyIds.includes(id))
    );
  });
}

export function isValidCreateProject(
  value: unknown,
): value is CreateProjectDto {
  if (typeof value !== 'object' || value === null) return false;
  const dto = value as Record<string, unknown>;

  if (!isNonEmptyString(dto.name)) return false;
  if (!isOptionalString(dto.description)) return false;
  if (
    dto.status !== undefined &&
    !(PROJECT_STATUS_VALUES as string[]).includes(dto.status as string)
  )
    return false;
  if (
    dto.projectType !== undefined &&
    dto.projectType !== null &&
    !(PROJECT_TYPE_VALUES as string[]).includes(dto.projectType as string)
  ) {
    return false;
  }
  if (!(PRIORITY_VALUES as string[]).includes(dto.priority as string))
    return false;

  if (!isParseableDate(dto.startDate) || !isParseableDate(dto.targetDate))
    return false;
  if (Date.parse(dto.targetDate) < Date.parse(dto.startDate)) return false;

  if (
    !Number.isInteger(dto.businessCriticalityRating) ||
    (dto.businessCriticalityRating as number) < 1 ||
    (dto.businessCriticalityRating as number) > 5
  )
    return false;

  if (
    dto.completionPct !== undefined &&
    !(
      typeof dto.completionPct === 'number' &&
      Number.isFinite(dto.completionPct) &&
      dto.completionPct >= 0 &&
      dto.completionPct <= 100
    )
  )
    return false;

  if (!isOptionalId(dto.businessCapabilityId)) return false;
  if (!isOptionalId(dto.projectManagerId)) return false;
  if (!isIdArray(dto.technologyIds)) return false;
  if (!isIdArray(dto.teamEmployeeIds)) return false;
  if (!isValidFeatures(dto.features, dto.technologyIds ?? [])) return false;

  return true;
}

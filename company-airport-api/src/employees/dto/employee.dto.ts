import { Department } from '../../generated/prisma/enums';

/**
 * Manual runtime validation, matching src/projects/dto/* — this project deliberately runs
 * without class-validator/ValidationPipe, so every endpoint validates its own body with an
 * exported type guard and the controller throws BadRequestException on a false.
 */

export const DEPARTMENT_VALUES = Object.values(Department) as Department[];

/**
 * Note the vocabulary: Prisma's `@map` renames only the DATABASE representation, so the API
 * speaks the schema member name — `DataAi`, never the mapped `"Data/AI"`. A client sending
 * the display string is rejected here rather than silently defaulting.
 */
export function isValidDepartment(value: unknown): value is Department {
  return (
    typeof value === 'string' && (DEPARTMENT_VALUES as string[]).includes(value)
  );
}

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
  /**
   * Optional: staff the new employee onto a project in the same transaction.
   *
   * `null` is accepted as well as absent, and means the same thing here — the roster form's
   * project picker sends null for its "Unassigned" option, and rejecting that made every
   * create without a project fail with a 400 the user could do nothing about.
   */
  projectId?: string | null;
  roleOnProject?: string;
}

export type UpdateEmployeeDto = Partial<CreateEmployeeDto>;

export interface AssignProjectDto {
  projectId: string;
  roleOnProject?: string;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || value === null || typeof value === 'string';
}

/** Proficiency is documented as 1..5 in the schema but only ENFORCED here. */
function isValidSkills(value: unknown): value is EmployeeSkillInput[] {
  if (value === undefined) return true;
  if (!Array.isArray(value)) return false;
  return value.every(
    (skill: unknown) =>
      typeof skill === 'object' &&
      skill !== null &&
      isNonEmptyString((skill as EmployeeSkillInput).name) &&
      Number.isInteger((skill as EmployeeSkillInput).proficiency) &&
      (skill as EmployeeSkillInput).proficiency >= 1 &&
      (skill as EmployeeSkillInput).proficiency <= 5,
  );
}

function isValidExperience(value: unknown): boolean {
  return (
    Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 60
  );
}

export function isValidCreateEmployee(
  value: unknown,
): value is CreateEmployeeDto {
  if (typeof value !== 'object' || value === null) return false;
  const dto = value as Record<string, unknown>;
  return (
    isNonEmptyString(dto.name) &&
    isNonEmptyString(dto.email) &&
    dto.email.includes('@') &&
    isValidDepartment(dto.department) &&
    isNonEmptyString(dto.team) &&
    isNonEmptyString(dto.role) &&
    isValidExperience(dto.experienceYears) &&
    (dto.isAvailableForAssignment === undefined ||
      typeof dto.isAvailableForAssignment === 'boolean') &&
    isOptionalString(dto.avatarUrl) &&
    isValidSkills(dto.skills) &&
    (dto.projectId === undefined ||
      dto.projectId === null ||
      isNonEmptyString(dto.projectId)) &&
    isOptionalString(dto.roleOnProject)
  );
}

/**
 * A PATCH body is every create field made optional, but it must still change SOMETHING —
 * an empty object is a client bug, not a no-op worth a database round trip.
 */
export function isValidUpdateEmployee(
  value: unknown,
): value is UpdateEmployeeDto {
  if (typeof value !== 'object' || value === null) return false;
  const dto = value as Record<string, unknown>;
  const fields = [
    'name',
    'email',
    'department',
    'team',
    'role',
    'experienceYears',
    'isAvailableForAssignment',
    'avatarUrl',
    'skills',
    'projectId',
    'roleOnProject',
  ];
  if (!fields.some((field) => dto[field] !== undefined)) return false;

  if (dto.name !== undefined && !isNonEmptyString(dto.name)) return false;
  if (
    dto.email !== undefined &&
    (!isNonEmptyString(dto.email) || !dto.email.includes('@'))
  )
    return false;
  if (dto.department !== undefined && !isValidDepartment(dto.department))
    return false;
  if (dto.team !== undefined && !isNonEmptyString(dto.team)) return false;
  if (dto.role !== undefined && !isNonEmptyString(dto.role)) return false;
  if (
    dto.experienceYears !== undefined &&
    !isValidExperience(dto.experienceYears)
  )
    return false;
  if (
    dto.isAvailableForAssignment !== undefined &&
    typeof dto.isAvailableForAssignment !== 'boolean'
  )
    return false;
  if (!isOptionalString(dto.avatarUrl)) return false;
  if (!isValidSkills(dto.skills)) return false;
  // null is meaningful on projectId: "take this employee off their project".
  if (
    dto.projectId !== undefined &&
    dto.projectId !== null &&
    !isNonEmptyString(dto.projectId)
  )
    return false;
  if (!isOptionalString(dto.roleOnProject)) return false;
  return true;
}

export function isValidAssignProject(
  value: unknown,
): value is AssignProjectDto {
  if (typeof value !== 'object' || value === null) return false;
  const dto = value as Record<string, unknown>;
  return isNonEmptyString(dto.projectId) && isOptionalString(dto.roleOnProject);
}

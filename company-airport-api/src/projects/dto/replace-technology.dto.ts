/**
 * Manual runtime validation, matching update-project-status.dto.ts — this project
 * deliberately runs without class-validator/ValidationPipe.
 */
export interface ReplaceTechnologyDto {
  currentTechnologyId: string;
  replacementTechnologyId: string;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidReplaceTechnology(
  value: unknown,
): value is ReplaceTechnologyDto {
  if (typeof value !== 'object' || value === null) return false;
  const dto = value as Record<string, unknown>;
  return (
    isNonEmptyString(dto.currentTechnologyId) &&
    isNonEmptyString(dto.replacementTechnologyId) &&
    dto.currentTechnologyId !== dto.replacementTechnologyId
  );
}

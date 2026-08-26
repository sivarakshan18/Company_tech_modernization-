/**
 * The progress write — the one thing the lifecycle could not do.
 *
 * `completionPct` was settable only at create time: no route updated it afterwards, and the
 * AI batch writes `healthScore`/`predictedDeliveryDate` and nothing else. A project therefore
 * could never reach 100%, which made every gate downstream of completion unreachable.
 *
 * Validated by hand, like every other DTO here — there is no `class-validator`/`ValidationPipe`
 * in this project. The bounds mirror the `completionPct` clause of `create-project.dto.ts`, so
 * a value that could be created can also be updated and vice versa.
 */
export interface UpdateProjectProgressDto {
  completionPct: number;
}

export function isValidProjectProgress(
  value: unknown,
): value is UpdateProjectProgressDto {
  if (typeof value !== 'object' || value === null) return false;
  const dto = value as UpdateProjectProgressDto;
  return (
    typeof dto.completionPct === 'number' &&
    Number.isFinite(dto.completionPct) &&
    dto.completionPct >= 0 &&
    dto.completionPct <= 100
  );
}

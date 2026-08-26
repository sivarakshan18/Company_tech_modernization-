export interface UpdateProjectProgressDto {
    completionPct: number;
}
export declare function isValidProjectProgress(value: unknown): value is UpdateProjectProgressDto;

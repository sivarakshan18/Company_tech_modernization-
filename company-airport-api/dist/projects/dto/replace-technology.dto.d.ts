export interface ReplaceTechnologyDto {
    currentTechnologyId: string;
    replacementTechnologyId: string;
}
export declare function isValidReplaceTechnology(value: unknown): value is ReplaceTechnologyDto;

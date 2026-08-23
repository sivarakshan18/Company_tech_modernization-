export type SkillGapLevel = 'none' | 'minor' | 'significant';
export interface MissingSkill {
    skill: string;
    bestProficiency: number;
}
export interface SkillGap {
    level: SkillGapLevel;
    coverage: number;
    missing: MissingSkill[];
    label: string;
}
export declare const PROFICIENT_AT = 3;
interface SkillGapInput {
    requiredSkills: string[];
    teamSkills: {
        name: string;
        proficiency: number;
    }[];
}
export declare function deriveSkillGap(input: SkillGapInput): SkillGap;
export {};

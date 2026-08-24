import type { SkillGapLevel } from './skill-gap';
export type ReadinessLevel = 'ready' | 'review' | 'hold';
export interface Readiness {
    level: ReadinessLevel;
    reasons: string[];
    clearable: boolean;
}
interface ReadinessInput {
    status: string;
    completionPct: number;
    healthScore: number | null;
    teamSize: number;
    skillGap: {
        level: SkillGapLevel;
        missing: {
            skill: string;
        }[];
    };
}
export declare function deriveReadiness(input: ReadinessInput): Readiness;
export {};

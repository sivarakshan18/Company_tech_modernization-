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
    technologies: {
        name: string;
        version: string;
        lifecycleState: string;
        eolDate: Date | null;
    }[];
    skillGap: {
        level: SkillGapLevel;
        missing: {
            skill: string;
        }[];
    };
}
export declare function deriveReadiness(input: ReadinessInput, now?: Date): Readiness;
export {};

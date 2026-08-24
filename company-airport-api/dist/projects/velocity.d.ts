import { type SkillGap } from './skill-gap';
export type VelocityComponentKey = 'schedule' | 'skillCoverage' | 'teamSize' | 'relevantExperience' | 'status';
export interface VelocityComponent {
    key: VelocityComponentKey;
    label: string;
    score: number | null;
    weight: number;
    detail: string;
}
export interface Velocity {
    score: number;
    label: 'High' | 'Steady' | 'Slow' | 'Stalled';
    components: VelocityComponent[];
    concerns: VelocityComponent[];
    determinable: boolean;
}
export interface VelocityInput {
    status: string;
    completionPct: number;
    startDate: Date;
    targetDate: Date;
    requiredSkills: string[];
    team: {
        experienceYears: number;
        skills: {
            name: string;
            proficiency: number;
        }[];
    }[];
    skillGap: SkillGap;
}
export declare function deriveVelocity(input: VelocityInput, now?: Date): Velocity;

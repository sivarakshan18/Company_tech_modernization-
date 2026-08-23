export type TechRiskLevel = 'eol' | 'approaching' | 'deprecated' | 'supported';
export interface TechRisk {
    level: TechRiskLevel;
    daysToEol: number | null;
    label: string;
}
export declare const APPROACHING_EOL_DAYS = 180;
interface RiskInput {
    lifecycleState: string;
    eolDate: Date | null;
}
export declare function deriveTechRisk(tech: RiskInput, now?: Date): TechRisk;
export declare const TECH_RISK_WEIGHT: Record<TechRiskLevel, number>;
export {};

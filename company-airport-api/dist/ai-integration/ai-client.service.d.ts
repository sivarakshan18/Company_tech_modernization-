export interface VelocityInput {
    flightId: string;
    startDate: string;
    targetDate: string;
    progressPct: number;
}
export interface VelocityResult {
    flightId: string;
    velocityScore: number;
    eta: string | null;
}
export interface RecommendationPeerInput {
    id: string;
    name: string;
    isModern: boolean;
    healthPct: number;
    securityRating: number;
    reliabilityScore: number;
}
export interface RecommendationInput {
    technologyId: string;
    category: string;
    isModern: boolean;
    healthPct: number;
    securityRating: number;
    reliabilityScore: number;
    lifecycleState: string;
    daysToEol: number | null;
    peers: RecommendationPeerInput[];
}
export interface RecommendationResult {
    technologyId: string;
    modernizationScore: number;
    recommendedReplacementId: string | null;
    confidenceScore: number | null;
}
export declare class AiClientService {
    predictVelocity(inputs: VelocityInput[]): Promise<VelocityResult[]>;
    scoreTechnologies(inputs: RecommendationInput[]): Promise<RecommendationResult[]>;
}

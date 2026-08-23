import { Injectable } from '@nestjs/common';

// Internal-only wrapper around company-airport-ai (FastAPI) — the frontend never
// calls this service directly, only AiBatchService does.
const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? 'http://localhost:8000';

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
  /** Days until vendor end-of-support; negative once passed, null when unpublished. */
  daysToEol: number | null;
  peers: RecommendationPeerInput[];
}

export interface RecommendationResult {
  technologyId: string;
  modernizationScore: number;
  recommendedReplacementId: string | null;
  confidenceScore: number | null;
}

interface VelocityBatchResponseBody {
  predictions: {
    flight_id: string;
    velocity_score: number;
    eta: string | null;
  }[];
}

interface RecommendationBatchResponseBody {
  results: {
    technology_id: string;
    modernization_score: number;
    recommended_replacement_id: string | null;
    confidence_score: number | null;
  }[];
}

@Injectable()
export class AiClientService {
  async predictVelocity(inputs: VelocityInput[]): Promise<VelocityResult[]> {
    if (inputs.length === 0) return [];

    const response = await fetch(`${AI_SERVICE_URL}/predict/velocity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        flights: inputs.map((input) => ({
          flight_id: input.flightId,
          start_date: input.startDate,
          target_date: input.targetDate,
          progress_pct: input.progressPct,
        })),
      }),
    });
    if (!response.ok) {
      throw new Error(
        `AI service /predict/velocity responded ${response.status}`,
      );
    }
    const body = (await response.json()) as VelocityBatchResponseBody;
    return body.predictions.map((prediction) => ({
      flightId: prediction.flight_id,
      velocityScore: prediction.velocity_score,
      eta: prediction.eta,
    }));
  }

  async scoreTechnologies(
    inputs: RecommendationInput[],
  ): Promise<RecommendationResult[]> {
    if (inputs.length === 0) return [];

    const response = await fetch(`${AI_SERVICE_URL}/recommendations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: inputs.map((input) => ({
          technology_id: input.technologyId,
          category: input.category,
          is_modern: input.isModern,
          health_pct: input.healthPct,
          security_rating: input.securityRating,
          reliability_score: input.reliabilityScore,
          lifecycle_state: input.lifecycleState,
          days_to_eol: input.daysToEol,
          peers: input.peers.map((peer) => ({
            id: peer.id,
            name: peer.name,
            is_modern: peer.isModern,
            health_pct: peer.healthPct,
            security_rating: peer.securityRating,
            reliability_score: peer.reliabilityScore,
          })),
        })),
      }),
    });
    if (!response.ok) {
      throw new Error(
        `AI service /recommendations responded ${response.status}`,
      );
    }
    const body = (await response.json()) as RecommendationBatchResponseBody;
    return body.results.map((result) => ({
      technologyId: result.technology_id,
      modernizationScore: result.modernization_score,
      recommendedReplacementId: result.recommended_replacement_id,
      confidenceScore: result.confidence_score,
    }));
  }
}

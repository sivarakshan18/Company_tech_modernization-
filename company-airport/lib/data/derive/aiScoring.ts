/**
 * The two deterministic scorers the Python service used to own, ported to TypeScript.
 *
 * `company-airport-ai` was a FastAPI microservice called on a 30-minute NestJS batch that
 * cached `healthScore`/`predictedDeliveryDate` onto Project rows and `modernizationScore`
 * onto Technology rows. Neither scorer hosted a model — both are rules over data the
 * frontend now holds, so the service was pure latency once the database went away.
 *
 * The one behavioural difference, and it is an improvement: these run at READ time rather
 * than on a half-hourly batch, so a project's predicted delivery date responds to a
 * progress edit immediately instead of being stale for up to thirty minutes.
 *
 * Ported from app/services/velocity.py and app/services/recommendations.py.
 */

// ── predict_velocity ────────────────────────────────────────────────────────

const MIN_VELOCITY_SCORE = 0.2;
const MAX_VELOCITY_SCORE = 2.0;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function clamp(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value));
}

/** Whole days between two instants, matching the Python service's `date` arithmetic. */
function dayDelta(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}

export interface VelocityPredictionInput {
  startDate: Date;
  targetDate: Date;
  /** 0..100. */
  progressPct: number;
}

export interface VelocityPrediction {
  /** What the AI batch used to write onto `Project.healthScore`. */
  healthScore: number;
  /** What it used to write onto `Project.predictedDeliveryDate`. */
  predictedDeliveryDate: Date;
}

/**
 * Compares actual progress against the linear-schedule expectation between start and
 * target, then projects a delivery date from the observed daily rate.
 *
 * NOTE the historical naming collision this repo documents: the Python field is
 * `velocity_score` and it was persisted as `healthScore`. It is DELIVERY HEALTH, not
 * execution velocity — `derive/velocity.ts` owns that, and the two must never be merged.
 */
export function predictVelocity(
  input: VelocityPredictionInput,
  now: Date = new Date(),
): VelocityPrediction {
  const progress = clamp(input.progressPct, 0, 100);

  if (progress >= 100) {
    return { healthScore: MAX_VELOCITY_SCORE, predictedDeliveryDate: now };
  }

  const totalDays = dayDelta(input.startDate, input.targetDate);
  const elapsedDays = dayDelta(input.startDate, now);

  let healthScore: number;
  if (totalDays <= 0 || elapsedDays <= 0) {
    healthScore = 1;
  } else {
    const expected = Math.min(100, (elapsedDays / totalDays) * 100);
    healthScore = expected <= 0 ? 1 : progress / expected;
  }
  healthScore = clamp(healthScore, MIN_VELOCITY_SCORE, MAX_VELOCITY_SCORE);

  let predictedDeliveryDate: Date;
  if (elapsedDays > 0 && progress > 0) {
    const dailyRate = progress / elapsedDays;
    const remainingDays = (100 - progress) / dailyRate;
    predictedDeliveryDate = new Date(now.getTime() + Math.round(remainingDays) * MS_PER_DAY);
  } else {
    predictedDeliveryDate = input.targetDate;
  }

  return { healthScore: Number(healthScore.toFixed(3)), predictedDeliveryDate };
}

// ── score_technology ────────────────────────────────────────────────────────

const MODERNIZATION_THRESHOLD = 0.6;
const DEPRECATED_PENALTY = 0.3;
const MODERN_BONUS = 0.1;
const EOL_PASSED_PENALTY = 0.3;
const EOL_APPROACHING_PENALTY = 0.15;
const EOL_APPROACHING_DAYS = 180;

export interface ScorableTechnology {
  id: string;
  category: string;
  isModern: boolean;
  healthPct: number;
  securityRating: number;
  reliabilityScore: number;
  lifecycleState: string;
  eolDate: Date | null;
}

export interface TechnologyScore {
  modernizationScore: number;
  recommendedReplacementId: string | null;
  confidenceScore: number | null;
}

function eolPenalty(daysToEol: number | null): number {
  if (daysToEol === null) return 0;
  if (daysToEol < 0) return EOL_PASSED_PENALTY;
  if (daysToEol <= EOL_APPROACHING_DAYS) return EOL_APPROACHING_PENALTY;
  return 0;
}

function signalAvg(tech: ScorableTechnology): number {
  return (tech.healthPct + tech.securityRating + tech.reliabilityScore) / 3;
}

function modernizationScoreOf(tech: ScorableTechnology, now: Date): number {
  const daysToEol = tech.eolDate ? dayDelta(now, tech.eolDate) : null;
  const lifecyclePenalty = tech.lifecycleState === 'Deprecated' ? DEPRECATED_PENALTY : 0;
  const modernBonus = tech.isModern ? MODERN_BONUS : 0;
  // The STRONGER of the two, not their sum: "deprecated internally" and "past vendor EOL"
  // are two readings of one concern, and summing them floors every retired technology at
  // zero, destroying the ranking the modernization queue depends on.
  const viabilityPenalty = Math.max(lifecyclePenalty, eolPenalty(daysToEol));
  const raw = signalAvg(tech) / 100 - viabilityPenalty + modernBonus;
  return Number(clamp(raw, 0, 1).toFixed(3));
}

/**
 * Score one technology against its peers.
 *
 * `peers` is every OTHER technology in the same category — the bucketing the NestJS batch
 * did before calling the service. A replacement is only recommended when the score is low
 * AND a modern peer exists.
 */
export function scoreTechnology(
  tech: ScorableTechnology,
  peers: ScorableTechnology[],
  now: Date = new Date(),
): TechnologyScore {
  const modernizationScore = modernizationScoreOf(tech, now);

  if (modernizationScore >= MODERNIZATION_THRESHOLD) {
    return { modernizationScore, recommendedReplacementId: null, confidenceScore: null };
  }

  const modernPeers = peers.filter((peer) => peer.isModern);
  if (modernPeers.length === 0) {
    return { modernizationScore, recommendedReplacementId: null, confidenceScore: null };
  }

  const bestPeer = modernPeers.reduce((best, peer) =>
    signalAvg(peer) > signalAvg(best) ? peer : best,
  );
  const confidenceScore = Number(
    clamp(signalAvg(bestPeer) / 100 - modernizationScore, 0, 1).toFixed(3),
  );

  return { modernizationScore, recommendedReplacementId: bestPeer.id, confidenceScore };
}

/** Score a whole estate in one pass, bucketing peers by category as the batch did. */
export function scoreTechnologies(
  technologies: ScorableTechnology[],
  now: Date = new Date(),
): Map<string, TechnologyScore> {
  const byCategory = new Map<string, ScorableTechnology[]>();
  for (const tech of technologies) {
    const bucket = byCategory.get(tech.category);
    if (bucket) bucket.push(tech);
    else byCategory.set(tech.category, [tech]);
  }

  const scores = new Map<string, TechnologyScore>();
  for (const tech of technologies) {
    const peers = (byCategory.get(tech.category) ?? []).filter((peer) => peer.id !== tech.id);
    scores.set(tech.id, scoreTechnology(tech, peers, now));
  }
  return scores;
}

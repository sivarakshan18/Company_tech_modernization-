/**
 * Departure readiness — the Control Tower's decision, now derived server-side.
 *
 * This lives on the API rather than in the frontend because three consumers need the
 * SAME answer: the 3D experience (which obeys it physically — Ready flies, Review stops
 * at the hold-short, Hold never pushes back), the analytics roll-up, and the Power BI
 * export. Two implementations of one decision would drift.
 *
 * The rules extend the original frontend version with the two signals that did not exist
 * before: end-of-life technologies and team skill gaps.
 */

import { deriveTechRisk, type TechRiskLevel } from '../technologies/tech-risk';
import type { SkillGapLevel } from './skill-gap';

export type ReadinessLevel = 'ready' | 'review' | 'hold';

export interface Readiness {
  level: ReadinessLevel;
  /** Why, in the tower operator's words. Never empty. */
  reasons: string[];
  /** True when the tower may grant clearance. A hold can never be cleared. */
  clearable: boolean;
}

/** Below this, delivery health is bad enough that no clearance should be possible. */
const HOLD_HEALTH_THRESHOLD = 0.45;

interface ReadinessInput {
  status: string;
  completionPct: number;
  /** AI-derived; nullable until the first batch run. */
  healthScore: number | null;
  technologies: {
    name: string;
    version: string;
    lifecycleState: string;
    eolDate: Date | null;
  }[];
  skillGap: { level: SkillGapLevel; missing: { skill: string }[] };
}

/**
 * A missing health signal is neutral, never a hold — `healthScore` is nullable until the
 * first AI batch completes, and a project must not be grounded by an unrun job.
 */
function healthOf(input: ReadinessInput): number {
  return Number.isFinite(input.healthScore) ? (input.healthScore as number) : 1;
}

export function deriveReadiness(
  input: ReadinessInput,
  now: Date = new Date(),
): Readiness {
  const health = healthOf(input);
  const holdReasons: string[] = [];

  const risks = input.technologies.map((technology) => ({
    technology,
    risk: deriveTechRisk(technology, now),
  }));
  const byLevel = (level: TechRiskLevel) =>
    risks.filter((entry) => entry.risk.level === level);

  // ── Hold: nobody may wave these through ──────────────────────────────
  if (input.status === 'Delayed') holdReasons.push('Delivery is delayed');
  if (health < HOLD_HEALTH_THRESHOLD) {
    holdReasons.push(`Delivery health ${Math.round(health * 100)}%`);
  }
  for (const { technology, risk } of byLevel('eol')) {
    holdReasons.push(
      `${technology.name} ${technology.version} — ${risk.label}`,
    );
  }
  if (holdReasons.length > 0) {
    return { level: 'hold', reasons: holdReasons, clearable: false };
  }

  // ── Review: the tower may clear it after looking ─────────────────────
  const reviewReasons: string[] = [];
  if (input.status === 'AtRisk') reviewReasons.push('Delivery is at risk');
  for (const { technology, risk } of byLevel('approaching')) {
    reviewReasons.push(
      `${technology.name} ${technology.version} — ${risk.label}`,
    );
  }
  for (const { technology } of byLevel('deprecated')) {
    reviewReasons.push(
      `${technology.name} ${technology.version} is deprecated`,
    );
  }
  // A skill gap is a staffing problem, not a grounding one: it sends a project to the
  // tower for a decision but never holds it outright, however wide the gap. Only
  // delivery failure and end-of-life technology can ground a project.
  if (input.skillGap.level !== 'none') {
    const names = input.skillGap.missing.map((entry) => entry.skill);
    const prefix =
      input.skillGap.level === 'significant'
        ? 'Significant skill gap'
        : 'Skill gap';
    reviewReasons.push(`${prefix}: ${names.slice(0, 3).join(', ')}`);
  }
  if (reviewReasons.length > 0) {
    return { level: 'review', reasons: reviewReasons, clearable: true };
  }

  return {
    level: 'ready',
    reasons: [`${Math.round(input.completionPct)}% complete, stack supported`],
    clearable: false,
  };
}

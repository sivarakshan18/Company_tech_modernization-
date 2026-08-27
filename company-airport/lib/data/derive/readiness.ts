// Ported VERBATIM from company-airport-api/src/projects/readiness.ts when the backend was removed. It was already a pure
// function over plain objects, so it moved rather than being rewritten — the whole point
// is that readiness/velocity/skill-gap/risk keep deciding exactly what they decided before.
// Do not "improve" it here: the rules and their scope removals are documented below.

/**
 * Departure readiness — the Control Tower's decision, now derived server-side.
 *
 * This lives on the API rather than in the frontend because three consumers need the
 * SAME answer: the 3D experience (which obeys it physically — Ready flies, Review stops
 * at the hold-short, Hold never pushes back), the analytics roll-up, and the Power BI
 * export. Two implementations of one decision would drift.
 *
 * SCOPE CHANGE. This used to ground and review projects on TECHNOLOGY LIFECYCLE — an
 * end-of-life dependency held a project outright, an approaching or deprecated one sent it
 * to the tower. Those three rules are gone. The product no longer presents technology as
 * something to be modernised; it presents which project uses what. Readiness is now purely
 * a question about DELIVERY and TEAM CAPABILITY, which is what the airport is for.
 *
 * The underlying columns (`eolDate`, `lifecycleState`, `modernizationReadiness`) are NOT
 * deleted — analytics and the CSV export still read them. They simply no longer decide
 * whether an aircraft may fly.
 *
 * Grounding policy: TWO conditions hold a project outright — a Delayed delivery and an
 * empty team, and nothing else. Everything else at most sends it to the tower for review.
 *
 * SECOND SCOPE CHANGE (after the technology-lifecycle rules): the DELIVERY HEALTH rule is
 * gone, at the user's direction. `healthScore` used to ground a project below a 0.45
 * floor and printed "Delivery health N%" as the hold reason; the AI batch still writes
 * the column and analytics still read it, but it no longer decides whether an aircraft
 * may fly and must not surface in any readiness reason string.
 */

import type { SkillGapLevel } from '@/lib/data/derive/skillGap';

export type ReadinessLevel = 'ready' | 'review' | 'hold';

export interface Readiness {
  level: ReadinessLevel;
  /** Why, in the tower operator's words. Never empty. */
  reasons: string[];
  /** True when the tower may grant clearance. A hold can never be cleared. */
  clearable: boolean;
}

interface ReadinessInput {
  status: string;
  completionPct: number;
  /**
   * AI-derived; nullable until the first batch run. Deliberately UNREAD here — the
   * delivery-health rule was removed at the user's direction (see the header). The field
   * stays on the input so every call site keeps compiling and the decision to ignore it
   * is visible in one place rather than silently dropped from the shape.
   */
  healthScore: number | null;
  /** Active (unassignedAt null) team members. Zero grounds the project — see below. */
  teamSize: number;
  skillGap: { level: SkillGapLevel; missing: { skill: string }[] };
}

export function deriveReadiness(input: ReadinessInput): Readiness {
  const holdReasons: string[] = [];

  // ── Hold: nobody may wave these through ──────────────────────────────
  // An unstaffed project is grounded outright: an aircraft with no crew cannot fly,
  // and this is what makes "assign employees -> project becomes flyable" a real
  // mechanism rather than UI copy. This is the third grounding condition, added
  // alongside delivery failure and end-of-life technology when project creation
  // moved into the product (new projects start with no team by design).
  if (input.teamSize === 0) {
    holdReasons.push('No crew assigned — assignment required');
  }
  if (input.status === 'Delayed') holdReasons.push('Delivery is delayed');
  if (holdReasons.length > 0) {
    return { level: 'hold', reasons: holdReasons, clearable: false };
  }

  // ── Review: the tower may clear it after looking ─────────────────────
  const reviewReasons: string[] = [];
  if (input.status === 'AtRisk') reviewReasons.push('Delivery is at risk');
  // A skill gap is a staffing problem, not a grounding one: it sends a project to the
  // tower for a decision but never holds it outright, however wide the gap. Only
  // delivery failure and an unstaffed project can ground a project.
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
    reasons: [
      `${Math.round(input.completionPct)}% complete, team covers the stack`,
    ],
    clearable: false,
  };
}

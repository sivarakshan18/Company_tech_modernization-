// Ported VERBATIM from company-airport-api/src/technologies/tech-risk.ts when the backend was removed. It was already a pure
// function over plain objects, so it moved rather than being rewritten — the whole point
// is that readiness/velocity/skill-gap/risk keep deciding exactly what they decided before.
// Do not "improve" it here: the rules and their scope removals are documented below.

/**
 * Technology lifecycle risk, derived at read time.
 *
 * `eolDate` is stored; the RISK is not. "Approaching EOL" changes meaning every
 * day without the row ever changing, so persisting a level would go stale silently
 * — the same reason "takeoff speed" is derived from healthScore rather than stored.
 */

export type TechRiskLevel = 'eol' | 'approaching' | 'deprecated' | 'supported';

export interface TechRisk {
  level: TechRiskLevel;
  /** Negative once the date has passed. Null when the technology has no published EOL. */
  daysToEol: number | null;
  /** Human-readable, ready for the HUD: "EOL since Apr 2022", "EOL in 87 days". */
  label: string;
}

/** A technology within this many days of end-of-support counts as "approaching". */
export const APPROACHING_EOL_DAYS = 180;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

interface RiskInput {
  lifecycleState: string;
  eolDate: Date | null;
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

export function deriveTechRisk(
  tech: RiskInput,
  now: Date = new Date(),
): TechRisk {
  const deprecated = tech.lifecycleState === 'Deprecated';

  if (!tech.eolDate) {
    return deprecated
      ? { level: 'deprecated', daysToEol: null, label: 'Deprecated' }
      : { level: 'supported', daysToEol: null, label: 'Supported' };
  }

  // Whole days, so a technology does not flip level mid-render.
  const daysToEol = Math.round(
    (tech.eolDate.getTime() - now.getTime()) / MS_PER_DAY,
  );

  if (daysToEol < 0) {
    return {
      level: 'eol',
      daysToEol,
      label: `EOL since ${formatMonthYear(tech.eolDate)}`,
    };
  }

  if (daysToEol <= APPROACHING_EOL_DAYS) {
    return {
      level: 'approaching',
      daysToEol,
      label: `EOL in ${daysToEol} days`,
    };
  }

  // Supported upstream but retired internally — still a governance risk.
  return deprecated
    ? { level: 'deprecated', daysToEol, label: 'Deprecated' }
    : { level: 'supported', daysToEol, label: 'Supported' };
}

/** Ranking for "worst first" lists. Higher is more urgent. */
export const TECH_RISK_WEIGHT: Record<TechRiskLevel, number> = {
  eol: 3,
  approaching: 2,
  deprecated: 1,
  supported: 0,
};

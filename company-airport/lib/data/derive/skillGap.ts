// Ported VERBATIM from company-airport-api/src/projects/skill-gap.ts when the backend was removed. It was already a pure
// function over plain objects, so it moved rather than being rewritten — the whole point
// is that readiness/velocity/skill-gap/risk keep deciding exactly what they decided before.
// Do not "improve" it here: the rules and their scope removals are documented below.

/**
 * Skill-gap analysis: what a project's stack DEMANDS vs what its staffed team CAN DO.
 *
 * Required skills are derived from the project's technologies rather than maintained
 * as a separate hand-kept list — a project using React requires React, and a list that
 * has to be updated by hand every time the stack changes is a list that goes stale.
 * `EmployeeSkill.name` is deliberately aligned with `Technology.name` so this join
 * needs no mapping table.
 */

export type SkillGapLevel = 'none' | 'minor' | 'significant';

export interface MissingSkill {
  skill: string;
  /** Best proficiency anyone staffed on the project has. 0 = nobody covers it. */
  bestProficiency: number;
}

export interface SkillGap {
  level: SkillGapLevel;
  /** 0..1 — share of required skills covered at or above PROFICIENT_AT. */
  coverage: number;
  missing: MissingSkill[];
  /** Human-readable summary for the HUD. */
  label: string;
}

/** At or above this proficiency, a skill counts as genuinely covered. */
export const PROFICIENT_AT = 3;

interface SkillGapInput {
  /** Technology names the project depends on. */
  requiredSkills: string[];
  /** Skills of every currently-staffed team member. */
  teamSkills: { name: string; proficiency: number }[];
}

/** Case/punctuation-insensitive so "Node.js" and "nodejs" match. */
function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function deriveSkillGap(input: SkillGapInput): SkillGap {
  const required = [...new Set(input.requiredSkills)];

  if (required.length === 0) {
    return {
      level: 'none',
      coverage: 1,
      missing: [],
      label: 'No stack recorded',
    };
  }

  // Best proficiency per normalized skill across the whole team.
  const best = new Map<string, number>();
  for (const skill of input.teamSkills) {
    const key = normalize(skill.name);
    best.set(key, Math.max(best.get(key) ?? 0, skill.proficiency));
  }

  const missing: MissingSkill[] = [];
  let covered = 0;

  for (const skill of required) {
    const bestProficiency = best.get(normalize(skill)) ?? 0;
    if (bestProficiency >= PROFICIENT_AT) {
      covered += 1;
    } else {
      missing.push({ skill, bestProficiency });
    }
  }

  const coverage = covered / required.length;

  // Worst-covered first — that is the one to staff or train for.
  missing.sort(
    (a, b) =>
      a.bestProficiency - b.bestProficiency || a.skill.localeCompare(b.skill),
  );

  const level: SkillGapLevel =
    coverage >= 0.99 ? 'none' : coverage >= 0.7 ? 'minor' : 'significant';

  const label =
    level === 'none'
      ? 'Team covers the full stack'
      : `${missing.length} of ${required.length} technologies under-covered`;

  return { level, coverage: Number(coverage.toFixed(3)), missing, label };
}

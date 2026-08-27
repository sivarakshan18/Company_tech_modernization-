// Ported VERBATIM from company-airport-api/src/projects/velocity.ts when the backend was removed. It was already a pure
// function over plain objects, so it moved rather than being rewritten — the whole point
// is that readiness/velocity/skill-gap/risk keep deciding exactly what they decided before.
// Do not "improve" it here: the rules and their scope removals are documented below.

/**
 * Project execution velocity — how fast this project is actually moving, and why.
 *
 * WHY THIS EXISTS. Before this file, "velocity" was a lie of naming: the frontend read
 * `velocityScore: api.healthScore` and the AI batch wrote `healthScore: prediction
 * .velocityScore`. One number wearing two names. The consequence was that team size,
 * skills and experience had ZERO effect on how fast any aircraft moved — so the product's
 * central promise, that assigning the right person speeds a project up, was not true.
 *
 * WHAT IT IS NOT. It is not `completionPct`. Completion says how far a project has come;
 * velocity says how well it is being executed right now. A project can be 80% done and
 * crawling, or 20% done and flying. Distance and speed are different quantities, and the
 * scene encodes them separately: completion drives the aircraft's POSITION along its
 * route, velocity drives its SPEED.
 *
 * DERIVED AT READ TIME, NEVER PERSISTED. Same rule the rest of this codebase follows for
 * anything visualisation-facing. It must not be written back onto `Project.healthScore`,
 * which the AI batch owns and which means something else.
 *
 * NO INVENTED INPUTS. Every component below reads a column or relation that genuinely
 * exists. Where an input is missing the component is reported as UNAVAILABLE and dropped
 * from the weighting rather than being silently defaulted to a flattering value — which is
 * what lets "Why is this project slow?" refuse to answer instead of fabricating a reason.
 */

import { PROFICIENT_AT, type SkillGap } from '@/lib/data/derive/skillGap';

export type VelocityComponentKey =
  'schedule' | 'skillCoverage' | 'teamSize' | 'relevantExperience' | 'status';

export interface VelocityComponent {
  key: VelocityComponentKey;
  label: string;
  /** 0..1, or null when the inputs for this component are not present. */
  score: number | null;
  weight: number;
  /** Plain-language reading, tied to real records. Shown in "why is this slow?". */
  detail: string;
}

export interface Velocity {
  /** 0..1 overall. 1 means executing as well as the available data can show. */
  score: number;
  /** Multiplier the 3D scene consumes for taxi/climb speed. */
  label: 'High' | 'Steady' | 'Slow' | 'Stalled';
  components: VelocityComponent[];
  /** Components scoring below CONCERN_AT, worst first — the answer to "why is it slow?". */
  concerns: VelocityComponent[];
  /** False when too little real data exists to make any claim. */
  determinable: boolean;
}

/** Below this a component is reported as a concern. */
const CONCERN_AT = 0.6;
/** A project needs at least this much of its weight covered before we will claim a cause. */
const MIN_DETERMINABLE_WEIGHT = 0.5;

export interface VelocityInput {
  status: string;
  completionPct: number;
  startDate: Date;
  targetDate: Date;
  /** Technology names the project depends on — also the required-skill list. */
  requiredSkills: string[];
  /** Currently-staffed team. */
  team: {
    experienceYears: number;
    skills: { name: string; proficiency: number }[];
  }[];
  /** Reused from skill-gap.ts — one implementation of coverage, not two. */
  skillGap: SkillGap;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** Case/punctuation-insensitive, matching skill-gap.ts so the two agree on what "React" is. */
function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Schedule adherence: completion achieved against schedule elapsed.
 *
 * A project 50% done half way to its target date is exactly on pace and scores 1. Ahead
 * scores 1; behind falls off proportionally. Before the start date, or on a zero-length
 * schedule, there is nothing to measure and the component is unavailable.
 */
function scheduleComponent(input: VelocityInput, now: Date): VelocityComponent {
  const start = input.startDate.getTime();
  const target = input.targetDate.getTime();
  const span = target - start;

  if (!Number.isFinite(span) || span <= 0) {
    return {
      key: 'schedule',
      label: 'Schedule adherence',
      score: null,
      weight: 0.3,
      detail: 'No usable schedule recorded',
    };
  }

  const elapsed = clamp01((now.getTime() - start) / span);
  if (elapsed <= 0) {
    return {
      key: 'schedule',
      label: 'Schedule adherence',
      score: null,
      weight: 0.3,
      detail: 'Not yet started',
    };
  }

  const expected = elapsed * 100;
  const ratio = clamp01(input.completionPct / Math.max(expected, 1));
  const behindBy = Math.round(expected - input.completionPct);

  return {
    key: 'schedule',
    label: 'Schedule adherence',
    score: ratio,
    weight: 0.3,
    detail:
      behindBy > 0
        ? `${Math.round(input.completionPct)}% complete against ${Math.round(expected)}% of the schedule elapsed — ${behindBy} points behind pace`
        : `${Math.round(input.completionPct)}% complete at ${Math.round(expected)}% of the schedule — on or ahead of pace`,
  };
}

/** Skill coverage, straight from skill-gap.ts. */
function skillComponent(input: VelocityInput): VelocityComponent {
  if (input.requiredSkills.length === 0) {
    return {
      key: 'skillCoverage',
      label: 'Skill coverage',
      score: null,
      weight: 0.25,
      detail: 'No technologies recorded, so no required skills to cover',
    };
  }
  const missing = input.skillGap.missing;
  return {
    key: 'skillCoverage',
    label: 'Skill coverage',
    score: input.skillGap.coverage,
    weight: 0.25,
    detail:
      missing.length === 0
        ? 'Team covers every technology on the stack'
        : `Not covered at proficiency ${PROFICIENT_AT}+: ${missing
            .slice(0, 3)
            .map((entry) => entry.skill)
            .join(', ')}`,
  };
}

/**
 * Team size, measured against how much stack there is to carry.
 *
 * Not an absolute headcount — three people on a two-technology project is well staffed and
 * on a nine-technology project is thin. One person per two technologies is treated as full
 * marks; the curve is deliberately gentle so this never dominates the score.
 */
function teamSizeComponent(input: VelocityInput): VelocityComponent {
  const size = input.team.length;
  if (size === 0) {
    return {
      key: 'teamSize',
      label: 'Team size',
      score: 0,
      weight: 0.15,
      detail: 'Nobody is assigned to this project',
    };
  }
  const needed = Math.max(1, Math.ceil(input.requiredSkills.length / 2));
  return {
    key: 'teamSize',
    label: 'Team size',
    score: clamp01(size / needed),
    weight: 0.15,
    detail: `${size} assigned for ${input.requiredSkills.length} technologies (about ${needed} expected)`,
  };
}

/**
 * RELEVANT experience — the component that stops "senior = fast".
 *
 * A person's years only count toward a project if the skills they hold actually appear on
 * that project's stack. A twenty-year specialist in something the project does not use
 * contributes nothing here, which is the whole point: the question is whether the project
 * has the right people, not impressive people. Ten relevant years is treated as full marks.
 */
function experienceComponent(input: VelocityInput): VelocityComponent {
  if (input.team.length === 0) {
    return {
      key: 'relevantExperience',
      label: 'Relevant experience',
      score: null,
      weight: 0.2,
      detail: 'No team assigned',
    };
  }
  if (input.requiredSkills.length === 0) {
    return {
      key: 'relevantExperience',
      label: 'Relevant experience',
      score: null,
      weight: 0.2,
      detail: 'No stack recorded to judge relevance against',
    };
  }

  const required = new Set(input.requiredSkills.map(normalize));
  let relevantYears = 0;
  let relevantPeople = 0;

  for (const member of input.team) {
    const holdsRelevant = member.skills.some(
      (skill) =>
        required.has(normalize(skill.name)) &&
        skill.proficiency >= PROFICIENT_AT,
    );
    if (holdsRelevant) {
      relevantPeople += 1;
      relevantYears += member.experienceYears;
    }
  }

  if (relevantPeople === 0) {
    return {
      key: 'relevantExperience',
      label: 'Relevant experience',
      score: 0,
      weight: 0.2,
      detail: `None of the ${input.team.length} assigned hold a stack skill at proficiency ${PROFICIENT_AT}+`,
    };
  }

  const averageYears = relevantYears / relevantPeople;
  return {
    key: 'relevantExperience',
    label: 'Relevant experience',
    score: clamp01(averageYears / 10),
    weight: 0.2,
    detail: `${relevantPeople} of ${input.team.length} hold stack skills, averaging ${averageYears.toFixed(1)} years`,
  };
}

/** Declared delivery status — a stated risk is evidence about execution. */
function statusComponent(input: VelocityInput): VelocityComponent {
  const score =
    input.status === 'Delayed'
      ? 0.2
      : input.status === 'AtRisk'
        ? 0.5
        : input.status === 'Planning'
          ? 0.7
          : 1;
  return {
    key: 'status',
    label: 'Delivery status',
    score,
    weight: 0.1,
    detail: `Reported status is ${input.status}`,
  };
}

export function deriveVelocity(
  input: VelocityInput,
  now: Date = new Date(),
): Velocity {
  const components = [
    scheduleComponent(input, now),
    skillComponent(input),
    teamSizeComponent(input),
    experienceComponent(input),
    statusComponent(input),
  ];

  // Unavailable components are DROPPED from the weighting rather than scored zero. Scoring
  // a missing input as zero would punish a project for data nobody has entered, which is
  // indistinguishable from punishing it for genuinely executing badly.
  const available = components.filter((c) => c.score !== null);
  const totalWeight = available.reduce((sum, c) => sum + c.weight, 0);
  const declaredWeight = components.reduce((sum, c) => sum + c.weight, 0);

  const score =
    totalWeight === 0
      ? 0
      : available.reduce((sum, c) => sum + (c.score as number) * c.weight, 0) /
        totalWeight;

  const concerns = available
    .filter((c) => (c.score as number) < CONCERN_AT)
    .sort((a, b) => (a.score as number) - (b.score as number));

  const label: Velocity['label'] =
    score >= 0.75
      ? 'High'
      : score >= 0.5
        ? 'Steady'
        : score >= 0.25
          ? 'Slow'
          : 'Stalled';

  return {
    score: Number(score.toFixed(3)),
    label,
    components,
    concerns,
    determinable: totalWeight / declaredWeight >= MIN_DETERMINABLE_WEIGHT,
  };
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deriveVelocity = deriveVelocity;
const skill_gap_1 = require("./skill-gap");
const CONCERN_AT = 0.6;
const MIN_DETERMINABLE_WEIGHT = 0.5;
function clamp01(value) {
    return value < 0 ? 0 : value > 1 ? 1 : value;
}
function normalize(name) {
    return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}
function scheduleComponent(input, now) {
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
        detail: behindBy > 0
            ? `${Math.round(input.completionPct)}% complete against ${Math.round(expected)}% of the schedule elapsed — ${behindBy} points behind pace`
            : `${Math.round(input.completionPct)}% complete at ${Math.round(expected)}% of the schedule — on or ahead of pace`,
    };
}
function skillComponent(input) {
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
        detail: missing.length === 0
            ? 'Team covers every technology on the stack'
            : `Not covered at proficiency ${skill_gap_1.PROFICIENT_AT}+: ${missing
                .slice(0, 3)
                .map((entry) => entry.skill)
                .join(', ')}`,
    };
}
function teamSizeComponent(input) {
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
function experienceComponent(input) {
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
        const holdsRelevant = member.skills.some((skill) => required.has(normalize(skill.name)) &&
            skill.proficiency >= skill_gap_1.PROFICIENT_AT);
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
            detail: `None of the ${input.team.length} assigned hold a stack skill at proficiency ${skill_gap_1.PROFICIENT_AT}+`,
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
function statusComponent(input) {
    const score = input.status === 'Delayed'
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
function deriveVelocity(input, now = new Date()) {
    const components = [
        scheduleComponent(input, now),
        skillComponent(input),
        teamSizeComponent(input),
        experienceComponent(input),
        statusComponent(input),
    ];
    const available = components.filter((c) => c.score !== null);
    const totalWeight = available.reduce((sum, c) => sum + c.weight, 0);
    const declaredWeight = components.reduce((sum, c) => sum + c.weight, 0);
    const score = totalWeight === 0
        ? 0
        : available.reduce((sum, c) => sum + c.score * c.weight, 0) /
            totalWeight;
    const concerns = available
        .filter((c) => c.score < CONCERN_AT)
        .sort((a, b) => a.score - b.score);
    const label = score >= 0.75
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
//# sourceMappingURL=velocity.js.map
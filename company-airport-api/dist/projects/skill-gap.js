"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROFICIENT_AT = void 0;
exports.deriveSkillGap = deriveSkillGap;
exports.PROFICIENT_AT = 3;
function normalize(name) {
    return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}
function deriveSkillGap(input) {
    const required = [...new Set(input.requiredSkills)];
    if (required.length === 0) {
        return {
            level: 'none',
            coverage: 1,
            missing: [],
            label: 'No stack recorded',
        };
    }
    const best = new Map();
    for (const skill of input.teamSkills) {
        const key = normalize(skill.name);
        best.set(key, Math.max(best.get(key) ?? 0, skill.proficiency));
    }
    const missing = [];
    let covered = 0;
    for (const skill of required) {
        const bestProficiency = best.get(normalize(skill)) ?? 0;
        if (bestProficiency >= exports.PROFICIENT_AT) {
            covered += 1;
        }
        else {
            missing.push({ skill, bestProficiency });
        }
    }
    const coverage = covered / required.length;
    missing.sort((a, b) => a.bestProficiency - b.bestProficiency || a.skill.localeCompare(b.skill));
    const level = coverage >= 0.99 ? 'none' : coverage >= 0.7 ? 'minor' : 'significant';
    const label = level === 'none'
        ? 'Team covers the full stack'
        : `${missing.length} of ${required.length} technologies under-covered`;
    return { level, coverage: Number(coverage.toFixed(3)), missing, label };
}
//# sourceMappingURL=skill-gap.js.map
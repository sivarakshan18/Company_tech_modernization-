"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deriveReadiness = deriveReadiness;
const tech_risk_1 = require("../technologies/tech-risk");
const HOLD_HEALTH_THRESHOLD = 0.45;
function healthOf(input) {
    return Number.isFinite(input.healthScore) ? input.healthScore : 1;
}
function deriveReadiness(input, now = new Date()) {
    const health = healthOf(input);
    const holdReasons = [];
    const risks = input.technologies.map((technology) => ({
        technology,
        risk: (0, tech_risk_1.deriveTechRisk)(technology, now),
    }));
    const byLevel = (level) => risks.filter((entry) => entry.risk.level === level);
    if (input.status === 'Delayed')
        holdReasons.push('Delivery is delayed');
    if (health < HOLD_HEALTH_THRESHOLD) {
        holdReasons.push(`Delivery health ${Math.round(health * 100)}%`);
    }
    for (const { technology, risk } of byLevel('eol')) {
        holdReasons.push(`${technology.name} ${technology.version} — ${risk.label}`);
    }
    if (holdReasons.length > 0) {
        return { level: 'hold', reasons: holdReasons, clearable: false };
    }
    const reviewReasons = [];
    if (input.status === 'AtRisk')
        reviewReasons.push('Delivery is at risk');
    for (const { technology, risk } of byLevel('approaching')) {
        reviewReasons.push(`${technology.name} ${technology.version} — ${risk.label}`);
    }
    for (const { technology } of byLevel('deprecated')) {
        reviewReasons.push(`${technology.name} ${technology.version} is deprecated`);
    }
    if (input.skillGap.level !== 'none') {
        const names = input.skillGap.missing.map((entry) => entry.skill);
        const prefix = input.skillGap.level === 'significant'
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
//# sourceMappingURL=readiness.js.map
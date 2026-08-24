"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deriveReadiness = deriveReadiness;
const HOLD_HEALTH_THRESHOLD = 0.45;
function healthOf(input) {
    return Number.isFinite(input.healthScore) ? input.healthScore : 1;
}
function deriveReadiness(input) {
    const health = healthOf(input);
    const holdReasons = [];
    if (input.teamSize === 0) {
        holdReasons.push('No crew assigned — assignment required');
    }
    if (input.status === 'Delayed')
        holdReasons.push('Delivery is delayed');
    if (health < HOLD_HEALTH_THRESHOLD) {
        holdReasons.push(`Delivery health ${Math.round(health * 100)}%`);
    }
    if (holdReasons.length > 0) {
        return { level: 'hold', reasons: holdReasons, clearable: false };
    }
    const reviewReasons = [];
    if (input.status === 'AtRisk')
        reviewReasons.push('Delivery is at risk');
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
        reasons: [`${Math.round(input.completionPct)}% complete, team covers the stack`],
        clearable: false,
    };
}
//# sourceMappingURL=readiness.js.map
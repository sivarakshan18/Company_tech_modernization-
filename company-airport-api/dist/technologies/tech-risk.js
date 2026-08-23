"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TECH_RISK_WEIGHT = exports.APPROACHING_EOL_DAYS = void 0;
exports.deriveTechRisk = deriveTechRisk;
exports.APPROACHING_EOL_DAYS = 180;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
function formatMonthYear(date) {
    return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}
function deriveTechRisk(tech, now = new Date()) {
    const deprecated = tech.lifecycleState === 'Deprecated';
    if (!tech.eolDate) {
        return deprecated
            ? { level: 'deprecated', daysToEol: null, label: 'Deprecated' }
            : { level: 'supported', daysToEol: null, label: 'Supported' };
    }
    const daysToEol = Math.round((tech.eolDate.getTime() - now.getTime()) / MS_PER_DAY);
    if (daysToEol < 0) {
        return {
            level: 'eol',
            daysToEol,
            label: `EOL since ${formatMonthYear(tech.eolDate)}`,
        };
    }
    if (daysToEol <= exports.APPROACHING_EOL_DAYS) {
        return {
            level: 'approaching',
            daysToEol,
            label: `EOL in ${daysToEol} days`,
        };
    }
    return deprecated
        ? { level: 'deprecated', daysToEol, label: 'Deprecated' }
        : { level: 'supported', daysToEol, label: 'Supported' };
}
exports.TECH_RISK_WEIGHT = {
    eol: 3,
    approaching: 2,
    deprecated: 1,
    supported: 0,
};
//# sourceMappingURL=tech-risk.js.map
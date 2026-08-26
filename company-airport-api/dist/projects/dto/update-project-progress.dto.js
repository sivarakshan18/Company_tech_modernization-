"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidProjectProgress = isValidProjectProgress;
function isValidProjectProgress(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const dto = value;
    return (typeof dto.completionPct === 'number' &&
        Number.isFinite(dto.completionPct) &&
        dto.completionPct >= 0 &&
        dto.completionPct <= 100);
}
//# sourceMappingURL=update-project-progress.dto.js.map
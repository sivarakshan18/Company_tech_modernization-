"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidReplaceTechnology = isValidReplaceTechnology;
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function isValidReplaceTechnology(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const dto = value;
    return (isNonEmptyString(dto.currentTechnologyId) &&
        isNonEmptyString(dto.replacementTechnologyId) &&
        dto.currentTechnologyId !== dto.replacementTechnologyId);
}
//# sourceMappingURL=replace-technology.dto.js.map
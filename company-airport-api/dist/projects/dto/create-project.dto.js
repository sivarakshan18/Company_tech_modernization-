"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROJECT_TYPE_VALUES = exports.PRIORITY_VALUES = exports.PROJECT_STATUS_VALUES = void 0;
exports.isValidCreateProject = isValidCreateProject;
const enums_1 = require("../../generated/prisma/enums");
exports.PROJECT_STATUS_VALUES = Object.values(enums_1.ProjectStatus);
exports.PRIORITY_VALUES = Object.values(enums_1.Priority);
exports.PROJECT_TYPE_VALUES = Object.values(enums_1.ProjectType);
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function isOptionalString(value) {
    return value === undefined || value === null || typeof value === 'string';
}
function isOptionalId(value) {
    return value === undefined || value === null || isNonEmptyString(value);
}
function isIdArray(value) {
    if (value === undefined)
        return true;
    return Array.isArray(value) && value.every(isNonEmptyString);
}
function isParseableDate(value) {
    return isNonEmptyString(value) && Number.isFinite(Date.parse(value));
}
function isValidFeatures(value, projectTechnologyIds) {
    if (value === undefined)
        return true;
    if (!Array.isArray(value))
        return false;
    return value.every((feature) => {
        if (typeof feature !== 'object' || feature === null)
            return false;
        const input = feature;
        if (!isNonEmptyString(input.name))
            return false;
        if (!isOptionalString(input.description))
            return false;
        if (input.technologyIds === undefined)
            return true;
        return (isIdArray(input.technologyIds) &&
            input.technologyIds.every((id) => projectTechnologyIds.includes(id)));
    });
}
function isValidCreateProject(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const dto = value;
    if (!isNonEmptyString(dto.name))
        return false;
    if (!isOptionalString(dto.description))
        return false;
    if (dto.status !== undefined &&
        !exports.PROJECT_STATUS_VALUES.includes(dto.status))
        return false;
    if (dto.projectType !== undefined &&
        dto.projectType !== null &&
        !exports.PROJECT_TYPE_VALUES.includes(dto.projectType)) {
        return false;
    }
    if (!exports.PRIORITY_VALUES.includes(dto.priority))
        return false;
    if (!isParseableDate(dto.startDate) || !isParseableDate(dto.targetDate))
        return false;
    if (Date.parse(dto.targetDate) < Date.parse(dto.startDate))
        return false;
    if (!Number.isInteger(dto.businessCriticalityRating) ||
        dto.businessCriticalityRating < 1 ||
        dto.businessCriticalityRating > 5)
        return false;
    if (dto.completionPct !== undefined &&
        !(typeof dto.completionPct === 'number' &&
            Number.isFinite(dto.completionPct) &&
            dto.completionPct >= 0 &&
            dto.completionPct <= 100))
        return false;
    if (!isOptionalId(dto.businessCapabilityId))
        return false;
    if (!isOptionalId(dto.projectManagerId))
        return false;
    if (!isIdArray(dto.technologyIds))
        return false;
    if (!isIdArray(dto.teamEmployeeIds))
        return false;
    if (!isValidFeatures(dto.features, dto.technologyIds ?? []))
        return false;
    return true;
}
//# sourceMappingURL=create-project.dto.js.map
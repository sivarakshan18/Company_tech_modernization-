"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEPARTMENT_VALUES = void 0;
exports.isValidDepartment = isValidDepartment;
exports.isValidCreateEmployee = isValidCreateEmployee;
exports.isValidUpdateEmployee = isValidUpdateEmployee;
exports.isValidAssignProject = isValidAssignProject;
const enums_1 = require("../../generated/prisma/enums");
exports.DEPARTMENT_VALUES = Object.values(enums_1.Department);
function isValidDepartment(value) {
    return (typeof value === 'string' && exports.DEPARTMENT_VALUES.includes(value));
}
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function isOptionalString(value) {
    return value === undefined || value === null || typeof value === 'string';
}
function isValidSkills(value) {
    if (value === undefined)
        return true;
    if (!Array.isArray(value))
        return false;
    return value.every((skill) => typeof skill === 'object' &&
        skill !== null &&
        isNonEmptyString(skill.name) &&
        Number.isInteger(skill.proficiency) &&
        skill.proficiency >= 1 &&
        skill.proficiency <= 5);
}
function isValidExperience(value) {
    return (Number.isInteger(value) && value >= 0 && value <= 60);
}
function isValidCreateEmployee(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const dto = value;
    return (isNonEmptyString(dto.name) &&
        isNonEmptyString(dto.email) &&
        dto.email.includes('@') &&
        isValidDepartment(dto.department) &&
        isNonEmptyString(dto.team) &&
        isNonEmptyString(dto.role) &&
        isValidExperience(dto.experienceYears) &&
        (dto.isAvailableForAssignment === undefined ||
            typeof dto.isAvailableForAssignment === 'boolean') &&
        isOptionalString(dto.avatarUrl) &&
        isValidSkills(dto.skills) &&
        (dto.projectId === undefined ||
            dto.projectId === null ||
            isNonEmptyString(dto.projectId)) &&
        isOptionalString(dto.roleOnProject));
}
function isValidUpdateEmployee(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const dto = value;
    const fields = [
        'name',
        'email',
        'department',
        'team',
        'role',
        'experienceYears',
        'isAvailableForAssignment',
        'avatarUrl',
        'skills',
        'projectId',
        'roleOnProject',
    ];
    if (!fields.some((field) => dto[field] !== undefined))
        return false;
    if (dto.name !== undefined && !isNonEmptyString(dto.name))
        return false;
    if (dto.email !== undefined &&
        (!isNonEmptyString(dto.email) || !dto.email.includes('@')))
        return false;
    if (dto.department !== undefined && !isValidDepartment(dto.department))
        return false;
    if (dto.team !== undefined && !isNonEmptyString(dto.team))
        return false;
    if (dto.role !== undefined && !isNonEmptyString(dto.role))
        return false;
    if (dto.experienceYears !== undefined &&
        !isValidExperience(dto.experienceYears))
        return false;
    if (dto.isAvailableForAssignment !== undefined &&
        typeof dto.isAvailableForAssignment !== 'boolean')
        return false;
    if (!isOptionalString(dto.avatarUrl))
        return false;
    if (!isValidSkills(dto.skills))
        return false;
    if (dto.projectId !== undefined &&
        dto.projectId !== null &&
        !isNonEmptyString(dto.projectId))
        return false;
    if (!isOptionalString(dto.roleOnProject))
        return false;
    return true;
}
function isValidAssignProject(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const dto = value;
    return isNonEmptyString(dto.projectId) && isOptionalString(dto.roleOnProject);
}
//# sourceMappingURL=employee.dto.js.map
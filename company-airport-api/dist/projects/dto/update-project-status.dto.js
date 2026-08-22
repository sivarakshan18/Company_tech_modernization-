"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROJECT_STATUS_VALUES = void 0;
exports.isValidProjectStatus = isValidProjectStatus;
const enums_1 = require("../../generated/prisma/enums");
exports.PROJECT_STATUS_VALUES = Object.values(enums_1.ProjectStatus);
function isValidProjectStatus(value) {
    return (typeof value === 'string' &&
        exports.PROJECT_STATUS_VALUES.includes(value));
}
//# sourceMappingURL=update-project-status.dto.js.map
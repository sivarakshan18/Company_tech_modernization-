"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.defineExtension = exports.JsonNullValueFilter = exports.NullsOrder = exports.QueryMode = exports.NullableJsonNullValueInput = exports.SortOrder = exports.MetricValueScalarFieldEnum = exports.MetricDefinitionScalarFieldEnum = exports.ProjectEmployeeScalarFieldEnum = exports.ProjectTechnologyScalarFieldEnum = exports.FeatureTechnologyScalarFieldEnum = exports.FeatureScalarFieldEnum = exports.TechnologyRecommendationScalarFieldEnum = exports.TechnologyScalarFieldEnum = exports.ProjectStatusHistoryScalarFieldEnum = exports.ProjectScalarFieldEnum = exports.BusinessCapabilityScalarFieldEnum = exports.EmployeeSkillScalarFieldEnum = exports.EmployeeScalarFieldEnum = exports.TransactionIsolationLevel = exports.ModelName = exports.AnyNull = exports.JsonNull = exports.DbNull = exports.NullTypes = exports.prismaVersion = exports.getExtensionContext = exports.Decimal = exports.Sql = exports.raw = exports.join = exports.empty = exports.sql = exports.PrismaClientValidationError = exports.PrismaClientInitializationError = exports.PrismaClientRustPanicError = exports.PrismaClientUnknownRequestError = exports.PrismaClientKnownRequestError = void 0;
const runtime = __importStar(require("@prisma/client/runtime/client"));
exports.PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError;
exports.PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError;
exports.PrismaClientRustPanicError = runtime.PrismaClientRustPanicError;
exports.PrismaClientInitializationError = runtime.PrismaClientInitializationError;
exports.PrismaClientValidationError = runtime.PrismaClientValidationError;
exports.sql = runtime.sqltag;
exports.empty = runtime.empty;
exports.join = runtime.join;
exports.raw = runtime.raw;
exports.Sql = runtime.Sql;
exports.Decimal = runtime.Decimal;
exports.getExtensionContext = runtime.Extensions.getExtensionContext;
exports.prismaVersion = {
    client: "7.9.1",
    engine: "e922089b7d7502aff4249d5da3420f6fa55fc6ad"
};
exports.NullTypes = {
    DbNull: runtime.NullTypes.DbNull,
    JsonNull: runtime.NullTypes.JsonNull,
    AnyNull: runtime.NullTypes.AnyNull,
};
exports.DbNull = runtime.DbNull;
exports.JsonNull = runtime.JsonNull;
exports.AnyNull = runtime.AnyNull;
exports.ModelName = {
    Employee: 'Employee',
    EmployeeSkill: 'EmployeeSkill',
    BusinessCapability: 'BusinessCapability',
    Project: 'Project',
    ProjectStatusHistory: 'ProjectStatusHistory',
    Technology: 'Technology',
    TechnologyRecommendation: 'TechnologyRecommendation',
    Feature: 'Feature',
    FeatureTechnology: 'FeatureTechnology',
    ProjectTechnology: 'ProjectTechnology',
    ProjectEmployee: 'ProjectEmployee',
    MetricDefinition: 'MetricDefinition',
    MetricValue: 'MetricValue'
};
exports.TransactionIsolationLevel = runtime.makeStrictEnum({
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
});
exports.EmployeeScalarFieldEnum = {
    id: 'id',
    name: 'name',
    email: 'email',
    avatarUrl: 'avatarUrl',
    department: 'department',
    team: 'team',
    role: 'role',
    experienceYears: 'experienceYears',
    isAvailableForAssignment: 'isAvailableForAssignment',
    deletedAt: 'deletedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
exports.EmployeeSkillScalarFieldEnum = {
    id: 'id',
    employeeId: 'employeeId',
    name: 'name',
    proficiency: 'proficiency',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
exports.BusinessCapabilityScalarFieldEnum = {
    id: 'id',
    name: 'name',
    slug: 'slug',
    description: 'description',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
exports.ProjectScalarFieldEnum = {
    id: 'id',
    code: 'code',
    name: 'name',
    description: 'description',
    status: 'status',
    priority: 'priority',
    projectType: 'projectType',
    startDate: 'startDate',
    targetDate: 'targetDate',
    actualDeliveryDate: 'actualDeliveryDate',
    predictedDeliveryDate: 'predictedDeliveryDate',
    completionPct: 'completionPct',
    healthScore: 'healthScore',
    businessCriticalityRating: 'businessCriticalityRating',
    projectManagerId: 'projectManagerId',
    businessCapabilityId: 'businessCapabilityId',
    deletedAt: 'deletedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
exports.ProjectStatusHistoryScalarFieldEnum = {
    id: 'id',
    projectId: 'projectId',
    status: 'status',
    note: 'note',
    changedAt: 'changedAt',
    changedById: 'changedById'
};
exports.TechnologyScalarFieldEnum = {
    id: 'id',
    name: 'name',
    version: 'version',
    category: 'category',
    logoUrl: 'logoUrl',
    isModern: 'isModern',
    modernizationScore: 'modernizationScore',
    healthPct: 'healthPct',
    lifecycleState: 'lifecycleState',
    securityRating: 'securityRating',
    reliabilityScore: 'reliabilityScore',
    modernizationReadiness: 'modernizationReadiness',
    eolDate: 'eolDate',
    latestVersion: 'latestVersion',
    deletedAt: 'deletedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
exports.TechnologyRecommendationScalarFieldEnum = {
    id: 'id',
    currentTechnologyId: 'currentTechnologyId',
    recommendedTechnologyId: 'recommendedTechnologyId',
    rationale: 'rationale',
    confidenceScore: 'confidenceScore',
    status: 'status',
    createdAt: 'createdAt',
    resolvedAt: 'resolvedAt'
};
exports.FeatureScalarFieldEnum = {
    id: 'id',
    name: 'name',
    slug: 'slug',
    description: 'description',
    docUrl: 'docUrl',
    reusabilityStatus: 'reusabilityStatus',
    projectId: 'projectId',
    ownerEmployeeId: 'ownerEmployeeId',
    deletedAt: 'deletedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
exports.FeatureTechnologyScalarFieldEnum = {
    featureId: 'featureId',
    technologyId: 'technologyId',
    createdAt: 'createdAt'
};
exports.ProjectTechnologyScalarFieldEnum = {
    projectId: 'projectId',
    technologyId: 'technologyId',
    createdAt: 'createdAt'
};
exports.ProjectEmployeeScalarFieldEnum = {
    projectId: 'projectId',
    employeeId: 'employeeId',
    assignedAt: 'assignedAt',
    unassignedAt: 'unassignedAt',
    roleOnProject: 'roleOnProject'
};
exports.MetricDefinitionScalarFieldEnum = {
    id: 'id',
    key: 'key',
    displayName: 'displayName',
    unit: 'unit',
    description: 'description',
    isActive: 'isActive',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
exports.MetricValueScalarFieldEnum = {
    id: 'id',
    metricDefinitionId: 'metricDefinitionId',
    recordedAt: 'recordedAt',
    value: 'value',
    dimension: 'dimension',
    createdAt: 'createdAt'
};
exports.SortOrder = {
    asc: 'asc',
    desc: 'desc'
};
exports.NullableJsonNullValueInput = {
    DbNull: exports.DbNull,
    JsonNull: exports.JsonNull
};
exports.QueryMode = {
    default: 'default',
    insensitive: 'insensitive'
};
exports.NullsOrder = {
    first: 'first',
    last: 'last'
};
exports.JsonNullValueFilter = {
    DbNull: exports.DbNull,
    JsonNull: exports.JsonNull,
    AnyNull: exports.AnyNull
};
exports.defineExtension = runtime.Extensions.defineExtension;
//# sourceMappingURL=prismaNamespace.js.map
import * as runtime from "@prisma/client/runtime/index-browser";
export type * from '../models.js';
export type * from './prismaNamespace.js';
export declare const Decimal: typeof runtime.Decimal;
export declare const NullTypes: {
    DbNull: (new (secret: never) => typeof runtime.DbNull);
    JsonNull: (new (secret: never) => typeof runtime.JsonNull);
    AnyNull: (new (secret: never) => typeof runtime.AnyNull);
};
export declare const DbNull: import("@prisma/client-runtime-utils").DbNullClass;
export declare const JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
export declare const AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
export declare const ModelName: {
    readonly Employee: "Employee";
    readonly EmployeeSkill: "EmployeeSkill";
    readonly BusinessCapability: "BusinessCapability";
    readonly Project: "Project";
    readonly ProjectStatusHistory: "ProjectStatusHistory";
    readonly Technology: "Technology";
    readonly TechnologyRecommendation: "TechnologyRecommendation";
    readonly Feature: "Feature";
    readonly FeatureTechnology: "FeatureTechnology";
    readonly ProjectTechnology: "ProjectTechnology";
    readonly ProjectEmployee: "ProjectEmployee";
    readonly MetricDefinition: "MetricDefinition";
    readonly MetricValue: "MetricValue";
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: "ReadUncommitted";
    readonly ReadCommitted: "ReadCommitted";
    readonly RepeatableRead: "RepeatableRead";
    readonly Serializable: "Serializable";
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const EmployeeScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly email: "email";
    readonly avatarUrl: "avatarUrl";
    readonly department: "department";
    readonly team: "team";
    readonly role: "role";
    readonly experienceYears: "experienceYears";
    readonly isAvailableForAssignment: "isAvailableForAssignment";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type EmployeeScalarFieldEnum = (typeof EmployeeScalarFieldEnum)[keyof typeof EmployeeScalarFieldEnum];
export declare const EmployeeSkillScalarFieldEnum: {
    readonly id: "id";
    readonly employeeId: "employeeId";
    readonly name: "name";
    readonly proficiency: "proficiency";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type EmployeeSkillScalarFieldEnum = (typeof EmployeeSkillScalarFieldEnum)[keyof typeof EmployeeSkillScalarFieldEnum];
export declare const BusinessCapabilityScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly slug: "slug";
    readonly description: "description";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type BusinessCapabilityScalarFieldEnum = (typeof BusinessCapabilityScalarFieldEnum)[keyof typeof BusinessCapabilityScalarFieldEnum];
export declare const ProjectScalarFieldEnum: {
    readonly id: "id";
    readonly code: "code";
    readonly name: "name";
    readonly description: "description";
    readonly status: "status";
    readonly priority: "priority";
    readonly projectType: "projectType";
    readonly startDate: "startDate";
    readonly targetDate: "targetDate";
    readonly actualDeliveryDate: "actualDeliveryDate";
    readonly predictedDeliveryDate: "predictedDeliveryDate";
    readonly completionPct: "completionPct";
    readonly healthScore: "healthScore";
    readonly businessCriticalityRating: "businessCriticalityRating";
    readonly projectManagerId: "projectManagerId";
    readonly businessCapabilityId: "businessCapabilityId";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type ProjectScalarFieldEnum = (typeof ProjectScalarFieldEnum)[keyof typeof ProjectScalarFieldEnum];
export declare const ProjectStatusHistoryScalarFieldEnum: {
    readonly id: "id";
    readonly projectId: "projectId";
    readonly status: "status";
    readonly note: "note";
    readonly changedAt: "changedAt";
    readonly changedById: "changedById";
};
export type ProjectStatusHistoryScalarFieldEnum = (typeof ProjectStatusHistoryScalarFieldEnum)[keyof typeof ProjectStatusHistoryScalarFieldEnum];
export declare const TechnologyScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly version: "version";
    readonly category: "category";
    readonly logoUrl: "logoUrl";
    readonly isModern: "isModern";
    readonly modernizationScore: "modernizationScore";
    readonly healthPct: "healthPct";
    readonly lifecycleState: "lifecycleState";
    readonly securityRating: "securityRating";
    readonly reliabilityScore: "reliabilityScore";
    readonly modernizationReadiness: "modernizationReadiness";
    readonly eolDate: "eolDate";
    readonly latestVersion: "latestVersion";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type TechnologyScalarFieldEnum = (typeof TechnologyScalarFieldEnum)[keyof typeof TechnologyScalarFieldEnum];
export declare const TechnologyRecommendationScalarFieldEnum: {
    readonly id: "id";
    readonly currentTechnologyId: "currentTechnologyId";
    readonly recommendedTechnologyId: "recommendedTechnologyId";
    readonly rationale: "rationale";
    readonly confidenceScore: "confidenceScore";
    readonly status: "status";
    readonly createdAt: "createdAt";
    readonly resolvedAt: "resolvedAt";
};
export type TechnologyRecommendationScalarFieldEnum = (typeof TechnologyRecommendationScalarFieldEnum)[keyof typeof TechnologyRecommendationScalarFieldEnum];
export declare const FeatureScalarFieldEnum: {
    readonly id: "id";
    readonly name: "name";
    readonly slug: "slug";
    readonly description: "description";
    readonly docUrl: "docUrl";
    readonly reusabilityStatus: "reusabilityStatus";
    readonly projectId: "projectId";
    readonly ownerEmployeeId: "ownerEmployeeId";
    readonly deletedAt: "deletedAt";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type FeatureScalarFieldEnum = (typeof FeatureScalarFieldEnum)[keyof typeof FeatureScalarFieldEnum];
export declare const FeatureTechnologyScalarFieldEnum: {
    readonly featureId: "featureId";
    readonly technologyId: "technologyId";
    readonly createdAt: "createdAt";
};
export type FeatureTechnologyScalarFieldEnum = (typeof FeatureTechnologyScalarFieldEnum)[keyof typeof FeatureTechnologyScalarFieldEnum];
export declare const ProjectTechnologyScalarFieldEnum: {
    readonly projectId: "projectId";
    readonly technologyId: "technologyId";
    readonly createdAt: "createdAt";
};
export type ProjectTechnologyScalarFieldEnum = (typeof ProjectTechnologyScalarFieldEnum)[keyof typeof ProjectTechnologyScalarFieldEnum];
export declare const ProjectEmployeeScalarFieldEnum: {
    readonly projectId: "projectId";
    readonly employeeId: "employeeId";
    readonly assignedAt: "assignedAt";
    readonly unassignedAt: "unassignedAt";
    readonly roleOnProject: "roleOnProject";
};
export type ProjectEmployeeScalarFieldEnum = (typeof ProjectEmployeeScalarFieldEnum)[keyof typeof ProjectEmployeeScalarFieldEnum];
export declare const MetricDefinitionScalarFieldEnum: {
    readonly id: "id";
    readonly key: "key";
    readonly displayName: "displayName";
    readonly unit: "unit";
    readonly description: "description";
    readonly isActive: "isActive";
    readonly createdAt: "createdAt";
    readonly updatedAt: "updatedAt";
};
export type MetricDefinitionScalarFieldEnum = (typeof MetricDefinitionScalarFieldEnum)[keyof typeof MetricDefinitionScalarFieldEnum];
export declare const MetricValueScalarFieldEnum: {
    readonly id: "id";
    readonly metricDefinitionId: "metricDefinitionId";
    readonly recordedAt: "recordedAt";
    readonly value: "value";
    readonly dimension: "dimension";
    readonly createdAt: "createdAt";
};
export type MetricValueScalarFieldEnum = (typeof MetricValueScalarFieldEnum)[keyof typeof MetricValueScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: "asc";
    readonly desc: "desc";
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const NullableJsonNullValueInput: {
    readonly DbNull: import("@prisma/client-runtime-utils").DbNullClass;
    readonly JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
};
export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput];
export declare const QueryMode: {
    readonly default: "default";
    readonly insensitive: "insensitive";
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const NullsOrder: {
    readonly first: "first";
    readonly last: "last";
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
export declare const JsonNullValueFilter: {
    readonly DbNull: import("@prisma/client-runtime-utils").DbNullClass;
    readonly JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
    readonly AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
};
export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter];

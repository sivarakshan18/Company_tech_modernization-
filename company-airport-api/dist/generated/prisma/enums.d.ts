export declare const Department: {
    readonly Engineering: "Engineering";
    readonly Product: "Product";
    readonly Design: "Design";
    readonly DataAi: "DataAi";
    readonly Operations: "Operations";
    readonly Sales: "Sales";
    readonly Executive: "Executive";
};
export type Department = (typeof Department)[keyof typeof Department];
export declare const Priority: {
    readonly Low: "Low";
    readonly Medium: "Medium";
    readonly High: "High";
    readonly Critical: "Critical";
};
export type Priority = (typeof Priority)[keyof typeof Priority];
export declare const ProjectType: {
    readonly ClientProject: "ClientProject";
    readonly CompanyProduct: "CompanyProduct";
};
export type ProjectType = (typeof ProjectType)[keyof typeof ProjectType];
export declare const ProjectStatus: {
    readonly Planning: "Planning";
    readonly OnTrack: "OnTrack";
    readonly AtRisk: "AtRisk";
    readonly Delayed: "Delayed";
    readonly Active: "Active";
    readonly Delivered: "Delivered";
};
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];
export declare const TechCategory: {
    readonly frontend: "frontend";
    readonly backend: "backend";
    readonly database: "database";
    readonly infrastructure: "infrastructure";
    readonly aiMl: "aiMl";
    readonly devops: "devops";
    readonly security: "security";
};
export type TechCategory = (typeof TechCategory)[keyof typeof TechCategory];
export declare const TechLifecycleState: {
    readonly Supported: "Supported";
    readonly Deprecated: "Deprecated";
};
export type TechLifecycleState = (typeof TechLifecycleState)[keyof typeof TechLifecycleState];
export declare const ModernizationReadiness: {
    readonly Ready: "Ready";
    readonly NeedsUpgrade: "NeedsUpgrade";
};
export type ModernizationReadiness = (typeof ModernizationReadiness)[keyof typeof ModernizationReadiness];
export declare const RecommendationStatus: {
    readonly Pending: "Pending";
    readonly Accepted: "Accepted";
    readonly Rejected: "Rejected";
    readonly Superseded: "Superseded";
};
export type RecommendationStatus = (typeof RecommendationStatus)[keyof typeof RecommendationStatus];
export declare const FeatureReusability: {
    readonly ReadyForReuse: "ReadyForReuse";
    readonly NeedsAdaptation: "NeedsAdaptation";
    readonly Internal: "Internal";
};
export type FeatureReusability = (typeof FeatureReusability)[keyof typeof FeatureReusability];

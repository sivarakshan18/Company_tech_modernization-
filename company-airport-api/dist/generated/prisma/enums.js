"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureReusability = exports.RecommendationStatus = exports.ModernizationReadiness = exports.TechLifecycleState = exports.TechCategory = exports.ProjectStatus = exports.Priority = exports.Department = void 0;
exports.Department = {
    Engineering: 'Engineering',
    Product: 'Product',
    Design: 'Design',
    DataAi: 'DataAi',
    Operations: 'Operations',
    Sales: 'Sales',
    Executive: 'Executive'
};
exports.Priority = {
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
    Critical: 'Critical'
};
exports.ProjectStatus = {
    Planning: 'Planning',
    OnTrack: 'OnTrack',
    AtRisk: 'AtRisk',
    Delayed: 'Delayed',
    Active: 'Active',
    Delivered: 'Delivered'
};
exports.TechCategory = {
    frontend: 'frontend',
    backend: 'backend',
    database: 'database',
    infrastructure: 'infrastructure',
    aiMl: 'aiMl',
    devops: 'devops',
    security: 'security'
};
exports.TechLifecycleState = {
    Supported: 'Supported',
    Deprecated: 'Deprecated'
};
exports.ModernizationReadiness = {
    Ready: 'Ready',
    NeedsUpgrade: 'NeedsUpgrade'
};
exports.RecommendationStatus = {
    Pending: 'Pending',
    Accepted: 'Accepted',
    Rejected: 'Rejected',
    Superseded: 'Superseded'
};
exports.FeatureReusability = {
    ReadyForReuse: 'ReadyForReuse',
    NeedsAdaptation: 'NeedsAdaptation',
    Internal: 'Internal'
};
//# sourceMappingURL=enums.js.map
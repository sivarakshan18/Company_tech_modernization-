"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const projects_service_1 = require("../projects/projects.service");
const technologies_service_1 = require("../technologies/technologies.service");
const tech_risk_1 = require("../technologies/tech-risk");
let AnalyticsService = class AnalyticsService {
    prisma;
    projects;
    technologies;
    constructor(prisma, projects, technologies) {
        this.prisma = prisma;
        this.projects = projects;
        this.technologies = technologies;
    }
    async overview() {
        const [projects, technologies, features, definitions] = await Promise.all([
            this.projects.findAll(),
            this.technologies.findAll(),
            this.prisma.feature.findMany({
                where: { deletedAt: null },
                include: { project: { select: { name: true } } },
            }),
            this.prisma.metricDefinition.findMany({
                where: { isActive: true },
                orderBy: { displayName: 'asc' },
            }),
        ]);
        const metrics = await Promise.all(definitions.map(async (definition) => {
            const latest = await this.prisma.metricValue.findFirst({
                where: { metricDefinitionId: definition.id },
                orderBy: { recordedAt: 'desc' },
            });
            return {
                key: definition.key,
                displayName: definition.displayName,
                unit: definition.unit,
                value: latest?.value ?? null,
                recordedAt: latest?.recordedAt ?? null,
            };
        }));
        const byStatus = countBy(projects, (project) => project.status);
        const byReadiness = countBy(projects, (project) => project.readiness.level);
        const avgCompletion = mean(projects.map((project) => project.completionPct));
        const avgHealth = mean(projects.map((project) => project.healthScore));
        const byRisk = countBy(technologies, (technology) => technology.risk.level);
        const atRiskTechnologies = technologies
            .filter((technology) => technology.risk.level !== 'supported')
            .sort((a, b) => tech_risk_1.TECH_RISK_WEIGHT[b.risk.level] - tech_risk_1.TECH_RISK_WEIGHT[a.risk.level] ||
            a.modernizationScore - b.modernizationScore)
            .map((technology) => ({
            id: technology.id,
            name: technology.name,
            version: technology.version,
            category: technology.category,
            risk: technology.risk,
            modernizationScore: technology.modernizationScore,
            projectCount: technology.projectCount,
        }));
        const duplicateGroups = groupBy(technologies, (technology) => technology.name)
            .filter((group) => group.items.length > 1)
            .map((group) => ({
            name: group.key,
            versionsInUse: group.items.length,
            projectCount: group.items.reduce((sum, item) => sum + item.projectCount, 0),
            versions: group.items.map((item) => ({
                id: item.id,
                version: item.version,
                risk: item.risk,
                projectCount: item.projectCount,
                modernizationScore: item.modernizationScore,
            })),
        }))
            .sort((a, b) => b.versionsInUse - a.versionsInUse || b.projectCount - a.projectCount);
        const skillGaps = projects
            .filter((project) => project.skillGap.level !== 'none')
            .map((project) => ({
            projectId: project.id,
            projectName: project.name,
            level: project.skillGap.level,
            coverage: project.skillGap.coverage,
            missing: project.skillGap.missing,
        }))
            .sort((a, b) => a.coverage - b.coverage);
        const scarcity = new Map();
        for (const gap of skillGaps) {
            for (const entry of gap.missing) {
                scarcity.set(entry.skill, (scarcity.get(entry.skill) ?? 0) + 1);
            }
        }
        const scarcestSkills = [...scarcity.entries()]
            .map(([skill, projectCount]) => ({ skill, projectCount }))
            .sort((a, b) => b.projectCount - a.projectCount || a.skill.localeCompare(b.skill))
            .slice(0, 8);
        const pendingRecommendations = await this.prisma.technologyRecommendation.findMany({
            where: { status: 'Pending' },
            include: {
                currentTechnology: {
                    select: { id: true, name: true, version: true },
                },
                recommendedTechnology: {
                    select: { id: true, name: true, version: true },
                },
            },
            orderBy: { confidenceScore: 'desc' },
        });
        const modernizationPriorities = pendingRecommendations.map((recommendation) => {
            const current = technologies.find((item) => item.id === recommendation.currentTechnologyId);
            return {
                recommendationId: recommendation.id,
                current: recommendation.currentTechnology,
                recommended: recommendation.recommendedTechnology,
                confidenceScore: recommendation.confidenceScore,
                rationale: recommendation.rationale,
                risk: current?.risk ?? null,
                projectCount: current?.projectCount ?? 0,
            };
        });
        const featureReuse = {
            total: features.length,
            readyForReuse: features.filter((feature) => feature.reusabilityStatus === 'ReadyForReuse').length,
            byProject: groupBy(features, (feature) => feature.project.name)
                .map((group) => ({ project: group.key, count: group.items.length }))
                .sort((a, b) => b.count - a.count),
        };
        return {
            metrics,
            projects: {
                total: projects.length,
                byStatus,
                byReadiness,
                avgCompletion,
                avgHealth,
                atRisk: projects
                    .filter((project) => project.readiness.level !== 'ready')
                    .map((project) => ({
                    id: project.id,
                    name: project.name,
                    status: project.status,
                    readiness: project.readiness,
                    completionPct: project.completionPct,
                })),
            },
            technology: {
                total: technologies.length,
                byRisk,
                atRisk: atRiskTechnologies,
                duplicates: duplicateGroups,
            },
            skills: { gaps: skillGaps, scarcest: scarcestSkills },
            modernization: { priorities: modernizationPriorities },
            features: featureReuse,
        };
    }
    async trends(keys) {
        const definitions = await this.prisma.metricDefinition.findMany({
            where: { isActive: true, ...(keys?.length ? { key: { in: keys } } : {}) },
            orderBy: { displayName: 'asc' },
            include: { values: { orderBy: { recordedAt: 'asc' } } },
        });
        return {
            series: definitions.map((definition) => ({
                key: definition.key,
                displayName: definition.displayName,
                unit: definition.unit,
                points: definition.values.map((value) => ({
                    recordedAt: value.recordedAt,
                    value: value.value,
                })),
            })),
        };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        projects_service_1.ProjectsService,
        technologies_service_1.TechnologiesService])
], AnalyticsService);
function countBy(items, key) {
    const out = {};
    for (const item of items) {
        const k = key(item);
        out[k] = (out[k] ?? 0) + 1;
    }
    return out;
}
function groupBy(items, key) {
    const map = new Map();
    for (const item of items) {
        const k = key(item);
        const bucket = map.get(k);
        if (bucket)
            bucket.push(item);
        else
            map.set(k, [item]);
    }
    return [...map.entries()].map(([k, groupItems]) => ({
        key: k,
        items: groupItems,
    }));
}
function mean(values) {
    if (values.length === 0)
        return 0;
    const total = values.reduce((sum, value) => sum + value, 0);
    return Number((total / values.length).toFixed(3));
}
//# sourceMappingURL=analytics.service.js.map
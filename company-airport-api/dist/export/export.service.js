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
exports.ExportService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const projects_service_1 = require("../projects/projects.service");
const technologies_service_1 = require("../technologies/technologies.service");
const csv_1 = require("./csv");
let ExportService = class ExportService {
    prisma;
    projects;
    technologies;
    constructor(prisma, projects, technologies) {
        this.prisma = prisma;
        this.projects = projects;
        this.technologies = technologies;
    }
    async projectsCsv() {
        const projects = await this.projects.findAll();
        return (0, csv_1.toCsv)([
            'project_id',
            'code',
            'name',
            'status',
            'priority',
            'readiness_level',
            'readiness_reasons',
            'completion_pct',
            'health_score',
            'business_criticality',
            'skill_gap_level',
            'skill_gap_coverage',
            'missing_skills',
            'technology_count',
            'deprecated_technology_count',
            'team_size',
            'project_manager',
            'business_capability',
            'start_date',
            'target_date',
            'predicted_delivery_date',
            'actual_delivery_date',
        ], projects.map((project) => [
            project.id,
            project.code,
            project.name,
            project.status,
            project.priority,
            project.readiness.level,
            project.readiness.reasons.join(' | '),
            project.completionPct,
            project.healthScore,
            project.businessCriticalityRating,
            project.skillGap.level,
            project.skillGap.coverage,
            project.skillGap.missing.map((entry) => entry.skill).join(' | '),
            project.technologies.length,
            project.technologies.filter((link) => link.technology.lifecycleState === 'Deprecated').length,
            project.teamEmployees.length,
            project.projectManager?.name ?? '',
            project.businessCapability?.name ?? '',
            project.startDate,
            project.targetDate,
            project.predictedDeliveryDate,
            project.actualDeliveryDate,
        ]));
    }
    async technologiesCsv() {
        const technologies = await this.technologies.findAll();
        return (0, csv_1.toCsv)([
            'technology_id',
            'name',
            'version',
            'category',
            'risk_level',
            'risk_label',
            'days_to_eol',
            'eol_date',
            'latest_version',
            'lifecycle_state',
            'modernization_readiness',
            'modernization_score',
            'health_pct',
            'security_rating',
            'reliability_score',
            'is_modern',
            'project_count',
            'is_duplicate',
            'versions_in_use',
        ], technologies.map((technology) => [
            technology.id,
            technology.name,
            technology.version,
            technology.category,
            technology.risk.level,
            technology.risk.label,
            technology.risk.daysToEol,
            technology.eolDate,
            technology.latestVersion,
            technology.lifecycleState,
            technology.modernizationReadiness,
            technology.modernizationScore,
            technology.healthPct,
            technology.securityRating,
            technology.reliabilityScore,
            technology.isModern,
            technology.projectCount,
            technology.duplicate.isDuplicate,
            technology.duplicate.versionsInUse,
        ]));
    }
    async skillGapsCsv() {
        const projects = await this.projects.findAll();
        const rows = projects.flatMap((project) => project.skillGap.missing.map((entry) => [
            project.id,
            project.code,
            project.name,
            project.skillGap.level,
            project.skillGap.coverage,
            entry.skill,
            entry.bestProficiency,
            project.teamEmployees.length,
        ]));
        return (0, csv_1.toCsv)([
            'project_id',
            'project_code',
            'project_name',
            'gap_level',
            'coverage',
            'missing_skill',
            'best_proficiency_on_team',
            'team_size',
        ], rows);
    }
    async featuresCsv() {
        const features = await this.prisma.feature.findMany({
            where: { deletedAt: null },
            include: {
                project: { select: { code: true, name: true } },
                ownerEmployee: { select: { name: true, email: true, team: true } },
                technologies: {
                    include: { technology: { select: { name: true, version: true } } },
                },
            },
            orderBy: { name: 'asc' },
        });
        return (0, csv_1.toCsv)([
            'feature_id',
            'name',
            'slug',
            'description',
            'reusability_status',
            'source_project_code',
            'source_project_name',
            'owner_name',
            'owner_email',
            'owner_team',
            'technologies',
            'doc_url',
        ], features.map((feature) => [
            feature.id,
            feature.name,
            feature.slug,
            feature.description,
            feature.reusabilityStatus,
            feature.project.code,
            feature.project.name,
            feature.ownerEmployee?.name ?? '',
            feature.ownerEmployee?.email ?? '',
            feature.ownerEmployee?.team ?? '',
            feature.technologies
                .map((link) => `${link.technology.name} ${link.technology.version}`)
                .join(' | '),
            feature.docUrl,
        ]));
    }
    async employeeSkillsCsv() {
        const employees = await this.prisma.employee.findMany({
            where: { deletedAt: null },
            include: {
                skills: { orderBy: { name: 'asc' } },
                projectAssignments: {
                    where: { unassignedAt: null },
                    include: { project: { select: { code: true, name: true } } },
                },
            },
            orderBy: { name: 'asc' },
        });
        const rows = employees.flatMap((employee) => employee.skills.map((skill) => [
            employee.id,
            employee.name,
            employee.email,
            employee.department,
            employee.team,
            employee.role,
            employee.experienceYears,
            employee.isAvailableForAssignment,
            skill.name,
            skill.proficiency,
            employee.projectAssignments
                .map((assignment) => assignment.project.code)
                .join(' | '),
        ]));
        return (0, csv_1.toCsv)([
            'employee_id',
            'name',
            'email',
            'department',
            'team',
            'role',
            'experience_years',
            'available_for_assignment',
            'skill',
            'proficiency',
            'assigned_projects',
        ], rows);
    }
};
exports.ExportService = ExportService;
exports.ExportService = ExportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        projects_service_1.ProjectsService,
        technologies_service_1.TechnologiesService])
], ExportService);
//# sourceMappingURL=export.service.js.map
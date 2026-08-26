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
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const skill_gap_1 = require("./skill-gap");
const readiness_1 = require("./readiness");
const velocity_1 = require("./velocity");
function slugify(value) {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
let ProjectsService = class ProjectsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        const projects = await this.prisma.project.findMany({
            where: { deletedAt: null },
            include: {
                projectManager: true,
                businessCapability: true,
                technologies: { include: { technology: true } },
                teamEmployees: {
                    where: { unassignedAt: null, employee: { deletedAt: null } },
                    include: { employee: { include: { skills: true } } },
                },
                statusHistory: {
                    orderBy: { changedAt: 'asc' },
                    include: { changedBy: { select: { name: true } } },
                },
            },
            orderBy: { name: 'asc' },
        });
        const now = new Date();
        return projects.map((project) => {
            const technologies = project.technologies.map((link) => link.technology);
            const skillGap = (0, skill_gap_1.deriveSkillGap)({
                requiredSkills: technologies.map((technology) => technology.name),
                teamSkills: project.teamEmployees.flatMap((member) => member.employee.skills.map((skill) => ({
                    name: skill.name,
                    proficiency: skill.proficiency,
                }))),
            });
            const readiness = (0, readiness_1.deriveReadiness)({
                status: project.status,
                completionPct: project.completionPct,
                healthScore: project.healthScore,
                teamSize: project.teamEmployees.length,
                skillGap,
            });
            const velocity = (0, velocity_1.deriveVelocity)({
                status: project.status,
                completionPct: project.completionPct,
                startDate: project.startDate,
                targetDate: project.targetDate,
                requiredSkills: technologies.map((technology) => technology.name),
                team: project.teamEmployees.map((member) => ({
                    experienceYears: member.employee.experienceYears,
                    skills: member.employee.skills.map((skill) => ({
                        name: skill.name,
                        proficiency: skill.proficiency,
                    })),
                })),
                skillGap,
            }, now);
            return { ...project, skillGap, readiness, velocity };
        });
    }
    async findOne(id) {
        const project = (await this.findAll()).find((entry) => entry.id === id);
        if (!project)
            throw new common_1.NotFoundException(`Project "${id}" not found`);
        return project;
    }
    async create(dto) {
        const technologyIds = [...new Set(dto.technologyIds ?? [])];
        const teamEmployeeIds = [...new Set(dto.teamEmployeeIds ?? [])];
        if (dto.businessCapabilityId) {
            const capability = await this.prisma.businessCapability.findUnique({
                where: { id: dto.businessCapabilityId },
            });
            if (!capability) {
                throw new common_1.NotFoundException(`Business capability "${dto.businessCapabilityId}" not found`);
            }
        }
        if (dto.projectManagerId) {
            const manager = await this.prisma.employee.findFirst({
                where: { id: dto.projectManagerId, deletedAt: null },
            });
            if (!manager) {
                throw new common_1.NotFoundException(`Employee "${dto.projectManagerId}" not found`);
            }
        }
        if (technologyIds.length > 0) {
            const found = await this.prisma.technology.findMany({
                where: { id: { in: technologyIds }, deletedAt: null },
                select: { id: true },
            });
            const missing = technologyIds.filter((id) => !found.some((row) => row.id === id));
            if (missing.length > 0) {
                throw new common_1.NotFoundException(`Technology "${missing[0]}" not found`);
            }
        }
        if (teamEmployeeIds.length > 0) {
            const found = await this.prisma.employee.findMany({
                where: { id: { in: teamEmployeeIds }, deletedAt: null },
                select: { id: true },
            });
            const missing = teamEmployeeIds.filter((id) => !found.some((row) => row.id === id));
            if (missing.length > 0) {
                throw new common_1.NotFoundException(`Employee "${missing[0]}" not found`);
            }
        }
        const code = await this.generateProjectCode(dto.name);
        const status = dto.status ?? 'Planning';
        const now = new Date();
        const created = await this.prisma.$transaction(async (tx) => {
            const project = await tx.project.create({
                data: {
                    code,
                    name: dto.name.trim(),
                    description: dto.description ?? null,
                    status,
                    priority: dto.priority,
                    projectType: dto.projectType ?? null,
                    startDate: new Date(dto.startDate),
                    targetDate: new Date(dto.targetDate),
                    completionPct: dto.completionPct ?? 0,
                    businessCriticalityRating: dto.businessCriticalityRating,
                    businessCapabilityId: dto.businessCapabilityId ?? null,
                    projectManagerId: dto.projectManagerId ?? null,
                },
            });
            await tx.projectStatusHistory.create({
                data: {
                    projectId: project.id,
                    status,
                    note: 'Initial status on project creation.',
                },
            });
            if (technologyIds.length > 0) {
                await tx.projectTechnology.createMany({
                    data: technologyIds.map((technologyId) => ({
                        projectId: project.id,
                        technologyId,
                    })),
                });
            }
            if (teamEmployeeIds.length > 0) {
                await tx.projectEmployee.updateMany({
                    where: { employeeId: { in: teamEmployeeIds }, unassignedAt: null },
                    data: { unassignedAt: now },
                });
                await tx.projectEmployee.createMany({
                    data: teamEmployeeIds.map((employeeId) => ({
                        projectId: project.id,
                        employeeId,
                    })),
                });
            }
            for (const feature of dto.features ?? []) {
                const slug = await this.dedupeFeatureSlug(tx, slugify(feature.name));
                const createdFeature = await tx.feature.create({
                    data: {
                        name: feature.name.trim(),
                        slug,
                        description: feature.description ?? null,
                        reusabilityStatus: 'Internal',
                        projectId: project.id,
                    },
                });
                const links = [...new Set(feature.technologyIds ?? [])];
                if (links.length > 0) {
                    await tx.featureTechnology.createMany({
                        data: links.map((technologyId) => ({
                            featureId: createdFeature.id,
                            technologyId,
                        })),
                    });
                }
            }
            return project;
        });
        const [enriched] = await this.findAll().then((projects) => projects.filter((entry) => entry.id === created.id));
        return enriched;
    }
    async generateProjectCode(name) {
        const stem = name
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, '')
            .slice(0, 4) || 'NEW';
        const prefix = `PRJ-${stem}-`;
        const existing = await this.prisma.project.findMany({
            where: { code: { startsWith: prefix } },
            select: { code: true },
        });
        const taken = new Set(existing.map((row) => row.code));
        for (let n = 1;; n += 1) {
            const candidate = `${prefix}${String(n).padStart(2, '0')}`;
            if (!taken.has(candidate))
                return candidate;
        }
    }
    async dedupeFeatureSlug(tx, base) {
        const slug = base || 'feature';
        const existing = await tx.feature.findMany({
            where: { slug: { startsWith: slug } },
            select: { slug: true },
        });
        const taken = new Set(existing.map((row) => row.slug));
        if (!taken.has(slug))
            return slug;
        for (let n = 2;; n += 1) {
            const candidate = `${slug}-${n}`;
            if (!taken.has(candidate))
                return candidate;
        }
    }
    async updateStatus(id, dto) {
        const existing = await this.prisma.project.findFirst({
            where: { id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Project "${id}" not found`);
        }
        if (dto.status === 'Delivered' && existing.completionPct < 100) {
            throw new common_1.BadRequestException(`Project "${id}" is ${existing.completionPct}% complete — only a project at 100% can be marked Delivered.`);
        }
        const [project] = await this.prisma.$transaction([
            this.prisma.project.update({
                where: { id },
                data: {
                    status: dto.status,
                    ...(dto.status === 'Delivered' && !existing.actualDeliveryDate
                        ? { actualDeliveryDate: new Date() }
                        : {}),
                },
            }),
            this.prisma.projectStatusHistory.create({
                data: {
                    projectId: id,
                    status: dto.status,
                    note: dto.note,
                    changedById: dto.changedById,
                },
            }),
        ]);
        return this.enriched(project.id);
    }
    async updateProgress(id, dto) {
        const existing = await this.prisma.project.findFirst({
            where: { id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Project "${id}" not found`);
        }
        if (existing.status === 'Delivered') {
            throw new common_1.BadRequestException(`Project "${id}" has been delivered — its completion is settled.`);
        }
        await this.prisma.project.update({
            where: { id },
            data: { completionPct: dto.completionPct },
        });
        return this.enriched(id);
    }
    async enriched(id) {
        const [project] = await this.findAll().then((projects) => projects.filter((entry) => entry.id === id));
        return project;
    }
    async replaceTechnology(id, dto) {
        const project = await this.prisma.project.findFirst({
            where: { id, deletedAt: null },
            include: { technologies: true },
        });
        if (!project) {
            throw new common_1.NotFoundException(`Project "${id}" not found`);
        }
        const holdsCurrent = project.technologies.some((link) => link.technologyId === dto.currentTechnologyId);
        if (!holdsCurrent) {
            throw new common_1.BadRequestException(`Project "${id}" does not use technology "${dto.currentTechnologyId}"`);
        }
        const replacement = await this.prisma.technology.findFirst({
            where: { id: dto.replacementTechnologyId, deletedAt: null },
        });
        if (!replacement) {
            throw new common_1.NotFoundException(`Technology "${dto.replacementTechnologyId}" not found`);
        }
        const alreadyHasReplacement = project.technologies.some((link) => link.technologyId === dto.replacementTechnologyId);
        await this.prisma.$transaction([
            this.prisma.projectTechnology.delete({
                where: {
                    projectId_technologyId: {
                        projectId: id,
                        technologyId: dto.currentTechnologyId,
                    },
                },
            }),
            ...(alreadyHasReplacement
                ? []
                : [
                    this.prisma.projectTechnology.create({
                        data: {
                            projectId: id,
                            technologyId: dto.replacementTechnologyId,
                        },
                    }),
                ]),
            this.prisma.technologyRecommendation.updateMany({
                where: {
                    currentTechnologyId: dto.currentTechnologyId,
                    recommendedTechnologyId: dto.replacementTechnologyId,
                    status: 'Pending',
                },
                data: { status: 'Accepted', resolvedAt: new Date() },
            }),
        ]);
        const [updated] = await this.findAll().then((projects) => projects.filter((entry) => entry.id === id));
        return updated;
    }
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map
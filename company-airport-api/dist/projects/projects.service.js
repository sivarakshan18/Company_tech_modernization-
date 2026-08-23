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
                    where: { unassignedAt: null },
                    include: { employee: { include: { skills: true } } },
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
                technologies: technologies.map((technology) => ({
                    name: technology.name,
                    version: technology.version,
                    lifecycleState: technology.lifecycleState,
                    eolDate: technology.eolDate,
                })),
                skillGap,
            }, now);
            return { ...project, skillGap, readiness };
        });
    }
    async updateStatus(id, dto) {
        const existing = await this.prisma.project.findFirst({
            where: { id, deletedAt: null },
        });
        if (!existing) {
            throw new common_1.NotFoundException(`Project "${id}" not found`);
        }
        const [project] = await this.prisma.$transaction([
            this.prisma.project.update({
                where: { id },
                data: { status: dto.status },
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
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
exports.TechnologiesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const tech_risk_1 = require("./tech-risk");
let TechnologiesService = class TechnologiesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        const technologies = await this.prisma.technology.findMany({
            where: { deletedAt: null },
            include: {
                recommendationsAsCurrent: {
                    where: { status: 'Pending' },
                    take: 1,
                    orderBy: { createdAt: 'desc' },
                },
                projects: {
                    where: { project: { deletedAt: null } },
                    include: {
                        project: {
                            select: {
                                id: true,
                                code: true,
                                name: true,
                                status: true,
                                projectType: true,
                                completionPct: true,
                            },
                        },
                    },
                },
            },
            orderBy: [{ name: 'asc' }, { version: 'asc' }],
        });
        const versionsByName = new Map();
        for (const technology of technologies) {
            versionsByName.set(technology.name, (versionsByName.get(technology.name) ?? 0) + 1);
        }
        const now = new Date();
        return technologies.map((technology) => ({
            ...technology,
            risk: (0, tech_risk_1.deriveTechRisk)(technology, now),
            usedByProjects: technology.projects.map((link) => link.project),
            projectCount: technology.projects.length,
            duplicate: {
                isDuplicate: (versionsByName.get(technology.name) ?? 1) > 1,
                versionsInUse: versionsByName.get(technology.name) ?? 1,
            },
        }));
    }
};
exports.TechnologiesService = TechnologiesService;
exports.TechnologiesService = TechnologiesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TechnologiesService);
//# sourceMappingURL=technologies.service.js.map
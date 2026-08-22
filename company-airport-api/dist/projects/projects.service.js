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
let ProjectsService = class ProjectsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.project.findMany({
            where: { deletedAt: null },
            include: {
                projectManager: true,
                businessCapability: true,
                technologies: { include: { technology: true } },
                teamEmployees: { where: { unassignedAt: null } },
            },
            orderBy: { name: 'asc' },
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
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProjectsService);
//# sourceMappingURL=projects.service.js.map
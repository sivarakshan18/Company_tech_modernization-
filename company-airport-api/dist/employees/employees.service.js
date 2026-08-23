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
exports.EmployeesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const EMPLOYEE_INCLUDE = {
    skills: {
        orderBy: [{ proficiency: 'desc' }, { name: 'asc' }],
    },
    projectAssignments: {
        where: { unassignedAt: null },
        take: 1,
        orderBy: { assignedAt: 'desc' },
    },
};
let EmployeesService = class EmployeesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.employee.findMany({
            where: { deletedAt: null },
            include: EMPLOYEE_INCLUDE,
            orderBy: { name: 'asc' },
        });
    }
    async findOne(id) {
        const employee = await this.prisma.employee.findFirst({
            where: { id, deletedAt: null },
            include: EMPLOYEE_INCLUDE,
        });
        if (!employee)
            throw new common_1.NotFoundException(`Employee "${id}" not found`);
        return employee;
    }
    async create(dto) {
        const existing = await this.prisma.employee.findUnique({
            where: { email: dto.email },
        });
        if (existing && existing.deletedAt === null) {
            throw new common_1.BadRequestException(`Email "${dto.email}" is already in use`);
        }
        if (dto.projectId)
            await this.assertProjectExists(dto.projectId);
        const scalars = {
            name: dto.name,
            email: dto.email,
            department: dto.department,
            team: dto.team,
            role: dto.role,
            experienceYears: dto.experienceYears,
            isAvailableForAssignment: dto.isAvailableForAssignment ?? true,
            avatarUrl: dto.avatarUrl ?? null,
        };
        const id = existing
            ? (await this.prisma.$transaction([
                this.prisma.employee.update({
                    where: { id: existing.id },
                    data: { ...scalars, deletedAt: null },
                }),
                this.prisma.employeeSkill.deleteMany({
                    where: { employeeId: existing.id },
                }),
                ...(dto.skills && dto.skills.length > 0
                    ? [
                        this.prisma.employeeSkill.createMany({
                            data: dto.skills.map((skill) => ({
                                employeeId: existing.id,
                                name: skill.name,
                                proficiency: skill.proficiency,
                            })),
                        }),
                    ]
                    : []),
            ]))[0].id
            : (await this.prisma.employee.create({
                data: {
                    ...scalars,
                    skills: dto.skills?.length
                        ? {
                            create: dto.skills.map((skill) => ({
                                name: skill.name,
                                proficiency: skill.proficiency,
                            })),
                        }
                        : undefined,
                },
            })).id;
        if (dto.projectId) {
            await this.assignToProject(id, {
                projectId: dto.projectId,
                roleOnProject: dto.roleOnProject,
            });
        }
        return this.findOne(id);
    }
    async update(id, dto) {
        await this.findOne(id);
        if (dto.email) {
            const clash = await this.prisma.employee.findUnique({
                where: { email: dto.email },
            });
            if (clash && clash.id !== id && clash.deletedAt === null) {
                throw new common_1.BadRequestException(`Email "${dto.email}" is already in use`);
            }
        }
        if (dto.projectId)
            await this.assertProjectExists(dto.projectId);
        const data = {};
        for (const key of [
            'name',
            'email',
            'department',
            'team',
            'role',
            'experienceYears',
            'isAvailableForAssignment',
        ]) {
            if (dto[key] !== undefined)
                data[key] = dto[key];
        }
        if (dto.avatarUrl !== undefined)
            data.avatarUrl = dto.avatarUrl ?? null;
        await this.prisma.$transaction([
            ...(Object.keys(data).length > 0
                ? [this.prisma.employee.update({ where: { id }, data })]
                : []),
            ...(dto.skills !== undefined
                ? [
                    this.prisma.employeeSkill.deleteMany({ where: { employeeId: id } }),
                    ...(dto.skills.length > 0
                        ? [
                            this.prisma.employeeSkill.createMany({
                                data: dto.skills.map((skill) => ({
                                    employeeId: id,
                                    name: skill.name,
                                    proficiency: skill.proficiency,
                                })),
                            }),
                        ]
                        : []),
                ]
                : []),
        ]);
        if (dto.projectId) {
            await this.assignToProject(id, {
                projectId: dto.projectId,
                roleOnProject: dto.roleOnProject,
            });
        }
        else if (dto.projectId === null) {
            await this.unassignAll(id);
        }
        return this.findOne(id);
    }
    async remove(id) {
        await this.findOne(id);
        const now = new Date();
        await this.prisma.$transaction([
            this.prisma.projectEmployee.updateMany({
                where: { employeeId: id, unassignedAt: null },
                data: { unassignedAt: now },
            }),
            this.prisma.employee.update({
                where: { id },
                data: { deletedAt: now, isAvailableForAssignment: false },
            }),
        ]);
        return { id, deletedAt: now };
    }
    async assignToProject(id, dto) {
        await this.findOne(id);
        await this.assertProjectExists(dto.projectId);
        await this.prisma.$transaction([
            this.prisma.projectEmployee.updateMany({
                where: {
                    employeeId: id,
                    unassignedAt: null,
                    projectId: { not: dto.projectId },
                },
                data: { unassignedAt: new Date() },
            }),
            this.prisma.projectEmployee.upsert({
                where: {
                    projectId_employeeId: { projectId: dto.projectId, employeeId: id },
                },
                create: {
                    projectId: dto.projectId,
                    employeeId: id,
                    roleOnProject: dto.roleOnProject ?? null,
                },
                update: {
                    unassignedAt: null,
                    assignedAt: new Date(),
                    roleOnProject: dto.roleOnProject ?? null,
                },
            }),
        ]);
        return this.findOne(id);
    }
    async unassignAll(id) {
        await this.findOne(id);
        await this.prisma.projectEmployee.updateMany({
            where: { employeeId: id, unassignedAt: null },
            data: { unassignedAt: new Date() },
        });
        return this.findOne(id);
    }
    async assertProjectExists(projectId) {
        const project = await this.prisma.project.findFirst({
            where: { id: projectId, deletedAt: null },
        });
        if (!project)
            throw new common_1.NotFoundException(`Project "${projectId}" not found`);
    }
};
exports.EmployeesService = EmployeesService;
exports.EmployeesService = EmployeesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EmployeesService);
//# sourceMappingURL=employees.service.js.map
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
exports.FeaturesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let FeaturesService = class FeaturesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(query) {
        const q = query?.trim();
        return this.prisma.feature.findMany({
            where: {
                deletedAt: null,
                ...(q
                    ? {
                        OR: [
                            { name: { contains: q, mode: 'insensitive' } },
                            { description: { contains: q, mode: 'insensitive' } },
                            {
                                technologies: {
                                    some: {
                                        technology: {
                                            name: { contains: q, mode: 'insensitive' },
                                        },
                                    },
                                },
                            },
                            {
                                project: {
                                    name: { contains: q, mode: 'insensitive' },
                                },
                            },
                        ],
                    }
                    : {}),
            },
            include: {
                project: { select: { id: true, name: true, code: true } },
                ownerEmployee: {
                    select: { id: true, name: true, email: true, team: true, role: true },
                },
                technologies: {
                    include: {
                        technology: { select: { id: true, name: true, version: true } },
                    },
                },
            },
            orderBy: [{ reusabilityStatus: 'asc' }, { name: 'asc' }],
        });
    }
};
exports.FeaturesService = FeaturesService;
exports.FeaturesService = FeaturesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FeaturesService);
//# sourceMappingURL=features.service.js.map
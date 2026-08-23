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
var AiBatchService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiBatchService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_client_service_1 = require("./ai-client.service");
let AiBatchService = AiBatchService_1 = class AiBatchService {
    prisma;
    aiClient;
    logger = new common_1.Logger(AiBatchService_1.name);
    constructor(prisma, aiClient) {
        this.prisma = prisma;
        this.aiClient = aiClient;
    }
    async runBatch() {
        await this.updateProjectVelocity();
        await this.updateTechnologyModernization();
    }
    async updateProjectVelocity() {
        const projects = await this.prisma.project.findMany({
            where: { deletedAt: null, status: { not: 'Delivered' } },
            select: {
                id: true,
                startDate: true,
                targetDate: true,
                completionPct: true,
            },
        });
        if (projects.length === 0)
            return;
        const predictions = await this.aiClient.predictVelocity(projects.map((project) => ({
            flightId: project.id,
            startDate: project.startDate.toISOString().slice(0, 10),
            targetDate: project.targetDate.toISOString().slice(0, 10),
            progressPct: project.completionPct,
        })));
        await Promise.all(predictions.map((prediction) => this.prisma.project.update({
            where: { id: prediction.flightId },
            data: {
                healthScore: prediction.velocityScore,
                predictedDeliveryDate: prediction.eta
                    ? new Date(prediction.eta)
                    : null,
            },
        })));
        this.logger.log(`Updated velocity/ETA for ${predictions.length} project(s).`);
    }
    async updateTechnologyModernization() {
        const technologies = await this.prisma.technology.findMany({
            where: { deletedAt: null },
            select: {
                id: true,
                name: true,
                category: true,
                isModern: true,
                healthPct: true,
                securityRating: true,
                reliabilityScore: true,
                lifecycleState: true,
                eolDate: true,
            },
        });
        if (technologies.length === 0)
            return;
        const now = new Date();
        const byCategory = new Map();
        for (const technology of technologies) {
            const peers = byCategory.get(technology.category) ?? [];
            peers.push(technology);
            byCategory.set(technology.category, peers);
        }
        const results = await this.aiClient.scoreTechnologies(technologies.map((technology) => ({
            technologyId: technology.id,
            category: technology.category,
            isModern: technology.isModern,
            healthPct: technology.healthPct,
            securityRating: technology.securityRating,
            reliabilityScore: technology.reliabilityScore,
            lifecycleState: technology.lifecycleState,
            daysToEol: daysUntil(technology.eolDate, now),
            peers: (byCategory.get(technology.category) ?? [])
                .filter((peer) => peer.id !== technology.id)
                .map((peer) => ({
                id: peer.id,
                name: peer.name,
                isModern: peer.isModern,
                healthPct: peer.healthPct,
                securityRating: peer.securityRating,
                reliabilityScore: peer.reliabilityScore,
            })),
        })));
        for (const result of results) {
            await this.prisma.technology.update({
                where: { id: result.technologyId },
                data: { modernizationScore: result.modernizationScore },
            });
            if (!result.recommendedReplacementId)
                continue;
            const existingPending = await this.prisma.technologyRecommendation.findFirst({
                where: {
                    currentTechnologyId: result.technologyId,
                    recommendedTechnologyId: result.recommendedReplacementId,
                    status: 'Pending',
                },
            });
            if (existingPending)
                continue;
            await this.prisma.technologyRecommendation.create({
                data: {
                    currentTechnologyId: result.technologyId,
                    recommendedTechnologyId: result.recommendedReplacementId,
                    confidenceScore: result.confidenceScore ?? undefined,
                    rationale: 'Generated by scheduled AI modernization scoring batch.',
                },
            });
        }
        this.logger.log(`Updated modernization scoring for ${results.length} technologie(s).`);
    }
};
exports.AiBatchService = AiBatchService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_30_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AiBatchService.prototype, "runBatch", null);
exports.AiBatchService = AiBatchService = AiBatchService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_client_service_1.AiClientService])
], AiBatchService);
function daysUntil(date, now) {
    if (!date)
        return null;
    return Math.round((date.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
}
//# sourceMappingURL=ai-batch.service.js.map
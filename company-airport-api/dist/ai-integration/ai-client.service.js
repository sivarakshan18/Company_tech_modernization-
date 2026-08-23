"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiClientService = void 0;
const common_1 = require("@nestjs/common");
const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? 'http://localhost:8000';
let AiClientService = class AiClientService {
    async predictVelocity(inputs) {
        if (inputs.length === 0)
            return [];
        const response = await fetch(`${AI_SERVICE_URL}/predict/velocity`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                flights: inputs.map((input) => ({
                    flight_id: input.flightId,
                    start_date: input.startDate,
                    target_date: input.targetDate,
                    progress_pct: input.progressPct,
                })),
            }),
        });
        if (!response.ok) {
            throw new Error(`AI service /predict/velocity responded ${response.status}`);
        }
        const body = (await response.json());
        return body.predictions.map((prediction) => ({
            flightId: prediction.flight_id,
            velocityScore: prediction.velocity_score,
            eta: prediction.eta,
        }));
    }
    async scoreTechnologies(inputs) {
        if (inputs.length === 0)
            return [];
        const response = await fetch(`${AI_SERVICE_URL}/recommendations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: inputs.map((input) => ({
                    technology_id: input.technologyId,
                    category: input.category,
                    is_modern: input.isModern,
                    health_pct: input.healthPct,
                    security_rating: input.securityRating,
                    reliability_score: input.reliabilityScore,
                    lifecycle_state: input.lifecycleState,
                    days_to_eol: input.daysToEol,
                    peers: input.peers.map((peer) => ({
                        id: peer.id,
                        name: peer.name,
                        is_modern: peer.isModern,
                        health_pct: peer.healthPct,
                        security_rating: peer.securityRating,
                        reliability_score: peer.reliabilityScore,
                    })),
                })),
            }),
        });
        if (!response.ok) {
            throw new Error(`AI service /recommendations responded ${response.status}`);
        }
        const body = (await response.json());
        return body.results.map((result) => ({
            technologyId: result.technology_id,
            modernizationScore: result.modernization_score,
            recommendedReplacementId: result.recommended_replacement_id,
            confidenceScore: result.confidence_score,
        }));
    }
};
exports.AiClientService = AiClientService;
exports.AiClientService = AiClientService = __decorate([
    (0, common_1.Injectable)()
], AiClientService);
//# sourceMappingURL=ai-client.service.js.map
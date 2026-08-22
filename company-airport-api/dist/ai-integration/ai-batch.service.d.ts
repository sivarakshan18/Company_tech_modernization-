import { PrismaService } from '../prisma/prisma.service';
import { AiClientService } from './ai-client.service';
export declare class AiBatchService {
    private readonly prisma;
    private readonly aiClient;
    private readonly logger;
    constructor(prisma: PrismaService, aiClient: AiClientService);
    runBatch(): Promise<void>;
    private updateProjectVelocity;
    private updateTechnologyModernization;
}

import { PrismaService } from '../prisma/prisma.service';
export declare class AnalyticsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    overview(): Promise<{
        metrics: {
            key: string;
            displayName: string;
            unit: string | null;
            value: number | null;
            recordedAt: Date | null;
        }[];
    }>;
}

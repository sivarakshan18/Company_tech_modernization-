import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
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

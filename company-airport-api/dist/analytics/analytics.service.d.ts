import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { TechnologiesService } from '../technologies/technologies.service';
export declare class AnalyticsService {
    private readonly prisma;
    private readonly projects;
    private readonly technologies;
    constructor(prisma: PrismaService, projects: ProjectsService, technologies: TechnologiesService);
    overview(): Promise<{
        metrics: {
            key: string;
            displayName: string;
            unit: string | null;
            value: number | null;
            recordedAt: Date | null;
        }[];
        projects: {
            total: number;
            byStatus: Record<string, number>;
            byReadiness: Record<string, number>;
            avgCompletion: number;
            avgHealth: number;
            atRisk: {
                id: string;
                name: string;
                status: import("../generated/prisma/enums").ProjectStatus;
                readiness: import("../projects/readiness").Readiness;
                completionPct: number;
            }[];
        };
        technology: {
            total: number;
            byRisk: Record<string, number>;
            atRisk: {
                id: string;
                name: string;
                version: string;
                category: import("../generated/prisma/enums").TechCategory;
                risk: import("../technologies/tech-risk").TechRisk;
                modernizationScore: number;
                projectCount: number;
            }[];
            duplicates: {
                name: string;
                versionsInUse: number;
                projectCount: number;
                versions: {
                    id: string;
                    version: string;
                    risk: import("../technologies/tech-risk").TechRisk;
                    projectCount: number;
                    modernizationScore: number;
                }[];
            }[];
        };
        skills: {
            gaps: {
                projectId: string;
                projectName: string;
                level: import("../projects/skill-gap").SkillGapLevel;
                coverage: number;
                missing: import("../projects/skill-gap").MissingSkill[];
            }[];
            scarcest: {
                skill: string;
                projectCount: number;
            }[];
        };
        modernization: {
            priorities: {
                recommendationId: string;
                current: {
                    name: string;
                    id: string;
                    version: string;
                };
                recommended: {
                    name: string;
                    id: string;
                    version: string;
                };
                confidenceScore: number | null;
                rationale: string | null;
                risk: import("../technologies/tech-risk").TechRisk | null;
                projectCount: number;
            }[];
        };
        features: {
            total: number;
            readyForReuse: number;
            byProject: {
                project: string;
                count: number;
            }[];
        };
    }>;
    trends(keys?: string[]): Promise<{
        series: {
            key: string;
            displayName: string;
            unit: string | null;
            points: {
                recordedAt: Date;
                value: number;
            }[];
        }[];
    }>;
}

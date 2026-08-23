import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { TechnologiesService } from '../technologies/technologies.service';
export declare class ExportService {
    private readonly prisma;
    private readonly projects;
    private readonly technologies;
    constructor(prisma: PrismaService, projects: ProjectsService, technologies: TechnologiesService);
    projectsCsv(): Promise<string>;
    technologiesCsv(): Promise<string>;
    skillGapsCsv(): Promise<string>;
    featuresCsv(): Promise<string>;
    employeeSkillsCsv(): Promise<string>;
}

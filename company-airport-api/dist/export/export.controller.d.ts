import { ExportService } from './export.service';
export declare class ExportController {
    private readonly exportService;
    constructor(exportService: ExportService);
    projects(): Promise<string>;
    technologies(): Promise<string>;
    skillGaps(): Promise<string>;
    features(): Promise<string>;
    employeeSkills(): Promise<string>;
}

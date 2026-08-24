"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const prisma_module_1 = require("./prisma/prisma.module");
const employees_module_1 = require("./employees/employees.module");
const projects_module_1 = require("./projects/projects.module");
const technologies_module_1 = require("./technologies/technologies.module");
const analytics_module_1 = require("./analytics/analytics.module");
const ai_integration_module_1 = require("./ai-integration/ai-integration.module");
const business_capabilities_module_1 = require("./business-capabilities/business-capabilities.module");
const features_module_1 = require("./features/features.module");
const export_module_1 = require("./export/export.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot(),
            prisma_module_1.PrismaModule,
            employees_module_1.EmployeesModule,
            projects_module_1.ProjectsModule,
            technologies_module_1.TechnologiesModule,
            analytics_module_1.AnalyticsModule,
            business_capabilities_module_1.BusinessCapabilitiesModule,
            features_module_1.FeaturesModule,
            export_module_1.ExportModule,
            ai_integration_module_1.AiIntegrationModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map
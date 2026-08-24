"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessCapabilitiesModule = void 0;
const common_1 = require("@nestjs/common");
const prisma_module_1 = require("../prisma/prisma.module");
const business_capabilities_controller_1 = require("./business-capabilities.controller");
const business_capabilities_service_1 = require("./business-capabilities.service");
let BusinessCapabilitiesModule = class BusinessCapabilitiesModule {
};
exports.BusinessCapabilitiesModule = BusinessCapabilitiesModule;
exports.BusinessCapabilitiesModule = BusinessCapabilitiesModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [business_capabilities_controller_1.BusinessCapabilitiesController],
        providers: [business_capabilities_service_1.BusinessCapabilitiesService],
    })
], BusinessCapabilitiesModule);
//# sourceMappingURL=business-capabilities.module.js.map
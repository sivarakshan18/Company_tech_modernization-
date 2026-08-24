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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessCapabilitiesController = void 0;
const common_1 = require("@nestjs/common");
const business_capabilities_service_1 = require("./business-capabilities.service");
let BusinessCapabilitiesController = class BusinessCapabilitiesController {
    businessCapabilitiesService;
    constructor(businessCapabilitiesService) {
        this.businessCapabilitiesService = businessCapabilitiesService;
    }
    findAll() {
        return this.businessCapabilitiesService.findAll();
    }
};
exports.BusinessCapabilitiesController = BusinessCapabilitiesController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BusinessCapabilitiesController.prototype, "findAll", null);
exports.BusinessCapabilitiesController = BusinessCapabilitiesController = __decorate([
    (0, common_1.Controller)('business-capabilities'),
    __metadata("design:paramtypes", [business_capabilities_service_1.BusinessCapabilitiesService])
], BusinessCapabilitiesController);
//# sourceMappingURL=business-capabilities.controller.js.map
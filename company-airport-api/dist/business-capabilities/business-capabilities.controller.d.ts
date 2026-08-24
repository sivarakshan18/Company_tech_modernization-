import { BusinessCapabilitiesService } from './business-capabilities.service';
export declare class BusinessCapabilitiesController {
    private readonly businessCapabilitiesService;
    constructor(businessCapabilitiesService: BusinessCapabilitiesService);
    findAll(): import("../generated/prisma/internal/prismaNamespace").PrismaPromise<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
    }[]>;
}

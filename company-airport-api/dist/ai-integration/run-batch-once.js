"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const ai_batch_service_1 = require("./ai-batch.service");
async function main() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule, {
        logger: ['log', 'warn', 'error'],
    });
    const batchService = app.get(ai_batch_service_1.AiBatchService);
    await batchService.runBatch();
    await app.close();
}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=run-batch-once.js.map
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../app.module';
import { AiBatchService } from './ai-batch.service';

// Manual trigger for AiBatchService.runBatch() — lets the scheduled batch (normally
// @Cron(EVERY_30_MINUTES)) be exercised on demand instead of waiting for the real
// interval, e.g. `npm run ai:batch`. company-airport-ai must already be running.
async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });
  const batchService = app.get(AiBatchService);
  await batchService.runBatch();
  await app.close();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

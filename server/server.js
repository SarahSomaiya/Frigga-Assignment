import { createApp } from './app.js';
import { env, validateRuntimeEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import {
  startDailyDiscoveryScheduler,
  stopDailyDiscoveryScheduler,
} from './jobs/dailyDiscoveryJob.js';

async function bootstrap() {
  const missingEnv = validateRuntimeEnv();
  if (missingEnv.length > 0) {
    console.error(
      `[StartupError] Missing required environment variables: ${missingEnv.join(', ')}`
    );
    console.error('Copy server/.env.example to server/.env and populate required values.');
    process.exit(1);
  }

  await connectDatabase(env.mongodbUri);
  console.info('[Database] Connected to MongoDB.');

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.info(`[Server] VentureRadar AI API listening on http://localhost:${env.port}`);
  });

  startDailyDiscoveryScheduler({ timezone: env.discoveryTimezone });

  const shutdown = async (signal) => {
    console.info(`[Server] Received ${signal}. Shutting down gracefully...`);
    stopDailyDiscoveryScheduler();
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[StartupError]', err);
  process.exit(1);
});

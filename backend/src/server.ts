import "dotenv/config";
import { createApp } from "./app";
import { env } from "./config/env";
import { Database } from "./config/database";
import { logger } from "./utils/logger";

async function bootstrap() {
  await Database.connect(env.MONGODB_URI);
  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info("server_listening", { port: env.PORT, env: env.NODE_ENV });
  });
}

bootstrap().catch((err) => {
  logger.error("server_bootstrap_failed", {
    message: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});

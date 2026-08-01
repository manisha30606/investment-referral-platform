"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const cron_factory_1 = require("./modules/cron/cron.factory");
const cron_scheduler_1 = require("./modules/cron/cron.scheduler");
const env_1 = require("./shared/config/env");
const connection_1 = require("./shared/database/connection");
async function main() {
  await (0, connection_1.connectDatabase)();

  const app = (0, app_1.createApp)();
  const cronService = (0, cron_factory_1.createCronService)();
  await (0, connection_1.ensureIndexes)();
  (0, cron_scheduler_1.scheduleDailyROIJob)(cronService);
  app.listen(env_1.env.port, () => {
    console.log(
      `server listening on port ${env_1.env.port} (${env_1.env.nodeEnv})`,
    );
  });
}
main().catch((err) => {
  console.error("[server] failed to start", err);
  process.exit(1);
});

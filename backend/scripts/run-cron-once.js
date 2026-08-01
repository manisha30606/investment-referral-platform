"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const connection_1 = require("../src/shared/database/connection");
const cron_factory_1 = require("../src/modules/cron/cron.factory");
async function main() {
  await (0, connection_1.connectDatabase)();
  await (0, connection_1.ensureIndexes)();
  const result = await (0, cron_factory_1.createCronService)().runDailyROIJob();

  await (0, connection_1.disconnectDatabase)();
}
main().catch((err) => {
  console.error("cron:run-once failed", err);
  process.exit(1);
});

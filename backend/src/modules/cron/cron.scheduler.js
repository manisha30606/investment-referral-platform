"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleDailyROIJob = scheduleDailyROIJob;
const node_cron_1 = __importDefault(require("node-cron"));
const env_1 = require("../../shared/config/env");
function scheduleDailyROIJob(cronService) {
  node_cron_1.default.schedule(
    "0 0 * * *",
    () => {
      cronService.runDailyROIJob().catch((err) => {
        console.error("[cron] daily ROI job crashed", err);
      });
    },
    { timezone: env_1.env.cronTimezone },
  );
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CronService = void 0;
const date_util_1 = require("../../shared/utils/date.util");
const DAILY_ROI_JOB = "daily-roi-job";
class CronService {
  cronLockRepository;
  investmentsRepository;
  roiService;
  constructor(cronLockRepository, investmentsRepository, roiService) {
    this.cronLockRepository = cronLockRepository;
    this.investmentsRepository = investmentsRepository;
    this.roiService = roiService;
  }
  async runDailyROIJob(processDate = new Date()) {
    const day = (0, date_util_1.toDateOnly)(processDate);
    const lock = await this.cronLockRepository.acquireLock(DAILY_ROI_JOB, day);
    if (!lock) {
      return { ran: false, processed: 0, skipped: 0, failed: 0 };
    }
    let processed = 0;
    let skipped = 0;
    let failed = 0;
    try {
      const investments =
        await this.investmentsRepository.findActiveForROI(day);
      for (const investment of investments) {
        try {
          const result = await this.roiService.creditDailyROI(investment, day);
          if (result) processed++;
          else skipped++;
        } catch (err) {
          failed++;
          console.error(
            `cron creditDailyROI failed for investment ${investment.id}`,
            err,
          );
        }
      }
    } finally {
      await this.cronLockRepository.releaseLock(lock.id);
    }
    return { ran: true, processed, skipped, failed };
  }
}
exports.CronService = CronService;

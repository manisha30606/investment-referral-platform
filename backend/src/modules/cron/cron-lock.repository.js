"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CronLockRepository = void 0;
const mongo_errors_util_1 = require("../../shared/database/mongo-errors.util");
const cron_lock_model_1 = require("./models/cron-lock.model");
class CronLockRepository {
  async acquireLock(jobName, date) {
    try {
      return await cron_lock_model_1.CronLock.create({
        jobName,
        date,
        acquiredAt: new Date(),
        completedAt: null,
      });
    } catch (err) {
      if ((0, mongo_errors_util_1.isDuplicateKeyError)(err)) return null;
      throw err;
    }
  }
  async releaseLock(lockId) {
    await cron_lock_model_1.CronLock.updateOne(
      { _id: lockId },
      { $set: { completedAt: new Date() } },
    ).exec();
  }
}
exports.CronLockRepository = CronLockRepository;

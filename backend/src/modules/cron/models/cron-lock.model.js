"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CronLock = void 0;
const mongoose_1 = require("mongoose");
const cronLockSchema = new mongoose_1.Schema({
  jobName: { type: String, required: true },
  date: { type: Date, required: true },
  acquiredAt: { type: Date, required: true, default: Date.now },
  completedAt: { type: Date, default: null },
});

cronLockSchema.index({ jobName: 1, date: 1 }, { unique: true });
exports.CronLock = (0, mongoose_1.model)("CronLock", cronLockSchema);

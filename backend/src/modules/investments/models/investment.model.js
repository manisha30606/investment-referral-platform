"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Investment = exports.INVESTMENT_STATUSES = void 0;
const mongoose_1 = require("mongoose");
exports.INVESTMENT_STATUSES = ["Active", "Completed", "Cancelled"];
const planSnapshotSchema = new mongoose_1.Schema(
  {
    dailyROIPercent: { type: Number, required: true },
    durationDays: { type: Number, required: true },
  },
  { _id: false },
);
const investmentSchema = new mongoose_1.Schema(
  {
    user: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    plan: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },
    planSnapshot: { type: planSnapshotSchema, required: true },
    amount: { type: Number, required: true, min: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: exports.INVESTMENT_STATUSES,
      default: "Active",
    },
    lastROIProcessedDate: { type: Date, default: null },
  },
  { timestamps: true },
);
investmentSchema.index({ user: 1, status: 1 });
investmentSchema.index({ status: 1, endDate: 1 });
exports.Investment = (0, mongoose_1.model)("Investment", investmentSchema);

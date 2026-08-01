"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Plan = void 0;
const mongoose_1 = require("mongoose");
const planSchema = new mongoose_1.Schema(
  {
    name: { type: String, required: true, trim: true },
    dailyROIPercent: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    minAmount: { type: Number, required: true, min: 0 },
    maxAmount: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
planSchema.index({ isActive: 1 });
exports.Plan = (0, mongoose_1.model)("Plan", planSchema);

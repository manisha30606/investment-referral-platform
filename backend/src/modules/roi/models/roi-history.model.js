"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROIHistory = exports.ROI_HISTORY_STATUSES = void 0;
const mongoose_1 = require("mongoose");
exports.ROI_HISTORY_STATUSES = ["Credited"];
const roiHistorySchema = new mongoose_1.Schema(
  {
    user: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    investment: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "Investment",
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: exports.ROI_HISTORY_STATUSES,
      default: "Credited",
    },
  },
  { timestamps: true },
);

roiHistorySchema.index({ investment: 1, date: 1 }, { unique: true });
exports.ROIHistory = (0, mongoose_1.model)("ROIHistory", roiHistorySchema);

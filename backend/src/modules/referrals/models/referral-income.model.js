"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralIncome = void 0;
const mongoose_1 = require("mongoose");
const referralIncomeSchema = new mongoose_1.Schema(
  {
    beneficiaryUser: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sourceUser: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    level: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    sourceROIHistory: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "ROIHistory",
      required: true,
    },
  },
  { timestamps: true },
);

referralIncomeSchema.index(
  { beneficiaryUser: 1, sourceROIHistory: 1, level: 1 },
  { unique: true },
);
exports.ReferralIncome = (0, mongoose_1.model)(
  "ReferralIncome",
  referralIncomeSchema,
);

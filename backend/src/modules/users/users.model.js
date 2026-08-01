"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = exports.ACCOUNT_STATUSES = void 0;
const mongoose_1 = require("mongoose");
exports.ACCOUNT_STATUSES = ["Active", "Suspended"];
const userSchema = new mongoose_1.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    referralCode: { type: String, required: true, unique: true },
    referredBy: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    ancestors: {
      type: [mongoose_1.Schema.Types.ObjectId],
      ref: "User",
      default: [],
      index: true,
    },
    accountStatus: {
      type: String,
      enum: exports.ACCOUNT_STATUSES,
      default: "Active",
    },
    isDeleted: { type: Boolean, default: false },
    walletBalance: { type: Number, default: 0 },
    totalROIEarned: { type: Number, default: 0 },
    totalLevelIncomeEarned: { type: Number, default: 0 },
    totalInvestment: { type: Number, default: 0 },
  },
  { timestamps: true },
);
userSchema.index({ accountStatus: 1, isDeleted: 1 });
exports.User = (0, mongoose_1.model)("User", userSchema);

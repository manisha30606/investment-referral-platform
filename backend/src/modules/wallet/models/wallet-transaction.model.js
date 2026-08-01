"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletTransaction =
  exports.WALLET_SOURCE_TYPES =
  exports.WALLET_TRANSACTION_TYPES =
    void 0;
const mongoose_1 = require("mongoose");
exports.WALLET_TRANSACTION_TYPES = ["CREDIT", "DEBIT"];
exports.WALLET_SOURCE_TYPES = ["ROI", "REFERRAL", "MANUAL"];
const walletTransactionSchema = new mongoose_1.Schema(
  {
    user: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: exports.WALLET_TRANSACTION_TYPES,
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    balanceAfter: { type: Number, required: true },
    sourceType: {
      type: String,
      enum: exports.WALLET_SOURCE_TYPES,
      required: true,
    },
    sourceRef: { type: mongoose_1.Schema.Types.ObjectId, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
walletTransactionSchema.index({ user: 1, createdAt: -1 });
exports.WalletTransaction = (0, mongoose_1.model)(
  "WalletTransaction",
  walletTransactionSchema,
);

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletRepository = void 0;
const users_model_1 = require("../users/users.model");
const wallet_transaction_model_1 = require("./models/wallet-transaction.model");
class WalletRepository {
  incrementBalance(userId, amount, sourceType, session) {
    const inc = { walletBalance: amount };
    if (sourceType === "ROI") inc.totalROIEarned = amount;
    if (sourceType === "REFERRAL") inc.totalLevelIncomeEarned = amount;
    return users_model_1.User.findByIdAndUpdate(
      userId,
      { $inc: inc },
      { new: true, session },
    ).exec();
  }
  async createLedgerEntry(attrs, session) {
    const created = await wallet_transaction_model_1.WalletTransaction.create(
      [attrs],
      { session },
    );
    return created[0];
  }
}
exports.WalletRepository = WalletRepository;

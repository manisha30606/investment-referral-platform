"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletService = void 0;
const mongoose_1 = require("mongoose");
const app_error_1 = require("../../shared/errors/app-error");

class WalletService {
  walletRepository;
  constructor(walletRepository) {
    this.walletRepository = walletRepository;
  }
  async credit(userId, amount, sourceType, sourceRef, session) {
    if (amount <= 0) {
      throw new app_error_1.ValidationError("Credit amount must be positive");
    }
    const user = await this.walletRepository.incrementBalance(
      userId,
      amount,
      sourceType,
      session,
    );
    if (!user) {
      throw new app_error_1.NotFoundError("User not found");
    }
    return this.walletRepository.createLedgerEntry(
      {
        user: new mongoose_1.Types.ObjectId(userId),
        type: "CREDIT",
        amount,
        balanceAfter: user.walletBalance,
        sourceType,
        sourceRef: new mongoose_1.Types.ObjectId(sourceRef),
      },
      session,
    );
  }
}
exports.WalletService = WalletService;

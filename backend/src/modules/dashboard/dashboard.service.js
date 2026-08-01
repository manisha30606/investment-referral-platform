"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const app_error_1 = require("../../shared/errors/app-error");
class DashboardService {
  usersRepository;
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  async getSummary(userId) {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new app_error_1.NotFoundError("User not found");
    }
    return {
      totalInvestment: user.totalInvestment,
      totalROIEarned: user.totalROIEarned,
      totalLevelIncomeEarned: user.totalLevelIncomeEarned,
      walletBalance: user.walletBalance,
    };
  }
}
exports.DashboardService = DashboardService;

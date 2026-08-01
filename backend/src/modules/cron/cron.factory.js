"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCronService = createCronService;
const investments_repository_1 = require("../investments/investments.repository");
const users_repository_1 = require("../users/users.repository");
const wallet_repository_1 = require("../wallet/wallet.repository");
const wallet_service_1 = require("../wallet/wallet.service");
const referral_income_repository_1 = require("../referrals/referral-income.repository");
const referrals_service_1 = require("../referrals/referrals.service");
const roi_history_repository_1 = require("../roi/roi-history.repository");
const roi_service_1 = require("../roi/roi.service");
const cron_lock_repository_1 = require("./cron-lock.repository");
const cron_service_1 = require("./cron.service");
function createCronService() {
  const usersRepository = new users_repository_1.UsersRepository();
  const walletService = new wallet_service_1.WalletService(
    new wallet_repository_1.WalletRepository(),
  );
  const referralService = new referrals_service_1.ReferralService(
    usersRepository,
    new referral_income_repository_1.ReferralIncomeRepository(),
    walletService,
  );
  const roiService = new roi_service_1.ROIService(
    new roi_history_repository_1.ROIHistoryRepository(),
    new investments_repository_1.InvestmentsRepository(),
    walletService,
    referralService,
  );
  return new cron_service_1.CronService(
    new cron_lock_repository_1.CronLockRepository(),
    new investments_repository_1.InvestmentsRepository(),
    roiService,
  );
}

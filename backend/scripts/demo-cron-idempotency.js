"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });

require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const connection_1 = require("../src/shared/database/connection");
const date_util_1 = require("../src/shared/utils/date.util");
const users_model_1 = require("../src/modules/users/users.model");
const investment_model_1 = require("../src/modules/investments/models/investment.model");
const roi_history_model_1 = require("../src/modules/roi/models/roi-history.model");
const referral_income_model_1 = require("../src/modules/referrals/models/referral-income.model");
const wallet_transaction_model_1 = require("../src/modules/wallet/models/wallet-transaction.model");
const cron_lock_model_1 = require("../src/modules/cron/models/cron-lock.model");
const users_repository_1 = require("../src/modules/users/users.repository");
const users_service_1 = require("../src/modules/users/users.service");
const cron_factory_1 = require("../src/modules/cron/cron.factory");
const password_util_1 = require("../src/shared/security/password.util");
const JOB_NAME = "daily-roi-job";
const REFERRER_EMAIL = "cron-demo.referrer@example.com";
const INVESTOR_EMAIL = "cron-demo.investor@example.com";
async function snapshot(userIds, investmentId) {
  const users = await users_model_1.User.find({ _id: { $in: userIds } }).sort({
    email: 1,
  });
  return {
    balances: users.map((u) => ({
      email: u.email,
      walletBalance: u.walletBalance,
    })),
    roiHistoryCount: await roi_history_model_1.ROIHistory.countDocuments({
      investment: investmentId,
    }),
    referralIncomeCount:
      await referral_income_model_1.ReferralIncome.countDocuments({
        sourceUser: { $in: userIds },
      }),
    walletTransactionCount:
      await wallet_transaction_model_1.WalletTransaction.countDocuments({
        user: { $in: userIds },
      }),
  };
}
async function cleanup(userIds, lockDay) {
  await investment_model_1.Investment.deleteMany({ user: { $in: userIds } });
  await roi_history_model_1.ROIHistory.deleteMany({ user: { $in: userIds } });
  await referral_income_model_1.ReferralIncome.deleteMany({
    $or: [
      { beneficiaryUser: { $in: userIds } },
      { sourceUser: { $in: userIds } },
    ],
  });
  await wallet_transaction_model_1.WalletTransaction.deleteMany({
    user: { $in: userIds },
  });
  await users_model_1.User.deleteMany({ _id: { $in: userIds } });
  await cron_lock_model_1.CronLock.deleteMany({
    jobName: JOB_NAME,
    date: lockDay,
  });
}

async function connectAndIndexWithRetry(attempts = 4) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      await (0, connection_1.connectDatabase)();
      await (0, connection_1.ensureIndexes)();
      return;
    } catch (err) {
      lastErr = err;
      console.log(
        `connectAndIndexWithRetry attempt ${i + 1}/${attempts} failed, reconnecting...`,
      );
      await (0, connection_1.disconnectDatabase)().catch(() => {});
    }
  }
  throw lastErr;
}
async function main() {
  await connectAndIndexWithRetry();

  const usersRepo = new users_repository_1.UsersRepository();
  const usersService = new users_service_1.UsersService(usersRepo);
  const passwordHash = await (0, password_util_1.hashPassword)(
    "DemoPassword123",
  );
  const referrer = await usersService.createUser({
    name: "Cron Demo Referrer",
    email: REFERRER_EMAIL,
    mobile: "9999900001",
    passwordHash,
    referrer: null,
  });
  const investor = await usersService.createUser({
    name: "Cron Demo Investor",
    email: INVESTOR_EMAIL,
    mobile: "9999900002",
    passwordHash,
    referrer,
  });
  const startDate = new Date();
  const investment = await investment_model_1.Investment.create({
    user: investor._id,
    plan: new mongoose_1.default.Types.ObjectId(),
    planSnapshot: { dailyROIPercent: 2, durationDays: 5 },
    amount: 20000,
    startDate,
    endDate: new Date(startDate.getTime() + 5 * date_util_1.MS_PER_DAY),
    status: "Active",
    lastROIProcessedDate: null,
  });

  const userIds = [referrer._id, investor._id];
  const lockDay = (0, date_util_1.toDateOnly)(startDate);
  const cronService = (0, cron_factory_1.createCronService)();
  try {
    const result1 = await cronService.runDailyROIJob(startDate);
    const snap1 = await snapshot(userIds, investment._id);

    const result2 = await cronService.runDailyROIJob(startDate);
    const snap2 = await snapshot(userIds, investment._id);

    const identical = JSON.stringify(snap1) === JSON.stringify(snap2);

    if (!identical) process.exitCode = 1;
  } finally {
    await cleanup(userIds, lockDay);

    await (0, connection_1.disconnectDatabase)();
  }
}
main().catch((err) => {
  console.error("demo-cron-idempotency failed", err);
  process.exit(1);
});

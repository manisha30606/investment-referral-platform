"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROIService = void 0;
const transaction_1 = require("../../shared/database/transaction");
const mongo_errors_util_1 = require("../../shared/database/mongo-errors.util");
const date_util_1 = require("../../shared/utils/date.util");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
function roundToPaise(amount) {
  return Math.round(amount * 100) / 100;
}
class ROIService {
  roiHistoryRepository;
  investmentsRepository;
  walletService;
  referralService;
  constructor(
    roiHistoryRepository,
    investmentsRepository,
    walletService,
    referralService,
  ) {
    this.roiHistoryRepository = roiHistoryRepository;
    this.investmentsRepository = investmentsRepository;
    this.walletService = walletService;
    this.referralService = referralService;
  }

  async creditDailyROI(investment, processDate = new Date()) {
    if (investment.status !== "Active") {
      return null;
    }
    const day = (0, date_util_1.toDateOnly)(processDate);
    const roiAmount = roundToPaise(
      investment.amount * (investment.planSnapshot.dailyROIPercent / 100),
    );

    const isFinalDay =
      day.getTime() >=
      (0, date_util_1.toDateOnly)(investment.endDate).getTime() -
        date_util_1.MS_PER_DAY;
    try {
      return await (0, transaction_1.withTransaction)(async (session) => {
        const roiHistory = await this.roiHistoryRepository.create(
          {
            user: investment.user,
            investment: investment._id,
            amount: roiAmount,
            date: day,
            status: "Credited",
          },
          session,
        );
        await this.walletService.credit(
          investment.user.toString(),
          roiAmount,
          "ROI",
          roiHistory.id,
          session,
        );
        await this.referralService.distributeLevelIncome(roiHistory, session);
        const updates = {
          lastROIProcessedDate: day,
        };
        if (isFinalDay) updates.status = "Completed";
        await this.investmentsRepository.markROIProcessed(
          investment.id,
          updates,
          session,
        );
        return roiHistory;
      });
    } catch (err) {
      if ((0, mongo_errors_util_1.isDuplicateKeyError)(err)) {
        return null;
      }
      throw err;
    }
  }
  async listMyROIHistory(userId, pagination) {
    const result = await this.roiHistoryRepository.findByUser(
      userId,
      pagination,
    );
    return (0, pagination_dto_1.toPaginatedResponse)(result, pagination);
  }
}
exports.ROIService = ROIService;

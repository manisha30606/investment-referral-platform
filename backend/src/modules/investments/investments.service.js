"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestmentsService = void 0;
const mongoose_1 = require("mongoose");
const app_error_1 = require("../../shared/errors/app-error");
const transaction_1 = require("../../shared/database/transaction");
const date_util_1 = require("../../shared/utils/date.util");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
class InvestmentsService {
  investmentsRepository;
  plansRepository;
  usersRepository;
  roiHistoryRepository;
  constructor(
    investmentsRepository,
    plansRepository,
    usersRepository,
    roiHistoryRepository,
  ) {
    this.investmentsRepository = investmentsRepository;
    this.plansRepository = plansRepository;
    this.usersRepository = usersRepository;
    this.roiHistoryRepository = roiHistoryRepository;
  }
  async createInvestment(userId, dto) {
    const plan = await this.plansRepository.findById(dto.planId);
    if (!plan) {
      throw new app_error_1.NotFoundError("Plan not found");
    }
    if (!plan.isActive) {
      throw new app_error_1.ValidationError("Plan is not currently active");
    }
    if (dto.amount < plan.minAmount || dto.amount > plan.maxAmount) {
      throw new app_error_1.ValidationError(
        `Amount must be between ${plan.minAmount} and ${plan.maxAmount}`,
      );
    }
    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + plan.durationDays * date_util_1.MS_PER_DAY,
    );
    return (0, transaction_1.withTransaction)(async (session) => {
      const investment = await this.investmentsRepository.create(
        {
          user: new mongoose_1.Types.ObjectId(userId),
          plan: plan._id,
          planSnapshot: {
            dailyROIPercent: plan.dailyROIPercent,
            durationDays: plan.durationDays,
          },
          amount: dto.amount,
          startDate,
          endDate,
          status: "Active",
          lastROIProcessedDate: null,
        },
        session,
      );
      await this.usersRepository.incrementTotalInvestment(
        userId,
        dto.amount,
        session,
      );
      return investment;
    });
  }
  async listMyInvestments(userId, pagination) {
    const result = await this.investmentsRepository.findByUser(
      userId,
      pagination,
    );
    return (0, pagination_dto_1.toPaginatedResponse)(result, pagination);
  }
  async getInvestmentDetail(userId, investmentId) {
    const investment = await this.investmentsRepository.findByIdForUser(
      investmentId,
      userId,
    );
    if (!investment) {
      throw new app_error_1.NotFoundError("Investment not found");
    }
    const roiAccruedToDate =
      await this.roiHistoryRepository.sumByInvestment(investmentId);
    const daysRemaining =
      investment.status === "Active"
        ? Math.max(
            0,
            Math.ceil(
              (investment.endDate.getTime() - Date.now()) /
                date_util_1.MS_PER_DAY,
            ),
          )
        : 0;
    return {
      id: investment.id,
      plan: investment.plan.toString(),
      planSnapshot: investment.planSnapshot,
      amount: investment.amount,
      startDate: investment.startDate.toISOString(),
      endDate: investment.endDate.toISOString(),
      status: investment.status,
      lastROIProcessedDate: investment.lastROIProcessedDate
        ? investment.lastROIProcessedDate.toISOString()
        : null,
      roiAccruedToDate,
      daysRemaining,
    };
  }
  async cancelInvestment(userId, investmentId) {
    const existing = await this.investmentsRepository.findByIdForUser(
      investmentId,
      userId,
    );
    if (!existing) {
      throw new app_error_1.NotFoundError("Investment not found");
    }
    const cancelled = await this.investmentsRepository.cancelIfActive(
      investmentId,
      userId,
    );
    if (!cancelled) {
      throw new app_error_1.ValidationError(
        `Cannot cancel an investment with status "${existing.status}"`,
      );
    }
    return cancelled;
  }
}
exports.InvestmentsService = InvestmentsService;

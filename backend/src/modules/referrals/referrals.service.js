"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralService = void 0;
const app_error_1 = require("../../shared/errors/app-error");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const referral_levels_config_1 = require("./referral-levels.config");
function roundToPaise(amount) {
  return Math.round(amount * 100) / 100;
}

class ReferralService {
  usersRepository;
  referralIncomeRepository;
  walletService;
  constructor(usersRepository, referralIncomeRepository, walletService) {
    this.usersRepository = usersRepository;
    this.referralIncomeRepository = referralIncomeRepository;
    this.walletService = walletService;
  }
  async distributeLevelIncome(roiHistory, session) {
    const investor = await this.usersRepository.findById(
      roiHistory.user.toString(),
      session,
    );
    if (!investor || investor.ancestors.length === 0) {
      return [];
    }
    const levelCount = Math.min(
      investor.ancestors.length,
      referral_levels_config_1.REFERRAL_LEVEL_PERCENTAGES.length,
    );
    const created = [];
    for (let i = 0; i < levelCount; i++) {
      const level = i + 1;
      const beneficiaryId = investor.ancestors[i];
      const percent = referral_levels_config_1.REFERRAL_LEVEL_PERCENTAGES[i];
      const levelAmount = roundToPaise(roiHistory.amount * (percent / 100));
      if (levelAmount <= 0) continue;
      const referralIncome = await this.referralIncomeRepository.create(
        {
          beneficiaryUser: beneficiaryId,
          sourceUser: investor._id,
          level,
          amount: levelAmount,
          date: roiHistory.date,
          sourceROIHistory: roiHistory._id,
        },
        session,
      );
      await this.walletService.credit(
        beneficiaryId.toString(),
        levelAmount,
        "REFERRAL",
        referralIncome.id,
        session,
      );
      created.push(referralIncome);
    }
    return created;
  }
  async getDirectReferrals(userId) {
    const referrals = await this.usersRepository.findByReferredBy(userId);

    return referrals.map((u) => {
      const { createdAt } = u;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        referralCode: u.referralCode,
        joinedAt: createdAt,
      };
    });
  }
  async getReferralTree(userId) {
    const root = await this.usersRepository.findById(userId);
    if (!root) {
      throw new app_error_1.NotFoundError("User not found");
    }
    const descendants = await this.usersRepository.findDescendants(userId);
    const childrenByParent = new Map();
    for (const d of descendants) {
      const parentId = d.referredBy.toString();
      const siblings = childrenByParent.get(parentId) ?? [];
      siblings.push(d);
      childrenByParent.set(parentId, siblings);
    }
    const buildNode = (id, name, level) => ({
      id,
      name,
      level,
      children: (childrenByParent.get(id) ?? []).map((child) =>
        buildNode(child._id.toString(), child.name, level + 1),
      ),
    });
    return buildNode(userId, root.name, 0);
  }
  async listMyReferralIncome(userId, pagination) {
    const result = await this.referralIncomeRepository.findByBeneficiary(
      userId,
      pagination,
    );
    return (0, pagination_dto_1.toPaginatedResponse)(result, pagination);
  }
}
exports.ReferralService = ReferralService;

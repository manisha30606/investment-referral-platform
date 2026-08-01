"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralIncomeRepository = void 0;
const referral_income_model_1 = require("./models/referral-income.model");
class ReferralIncomeRepository {
  async create(attrs, session) {
    const created = await referral_income_model_1.ReferralIncome.create(
      [attrs],
      { session },
    );
    return created[0];
  }
  async findByBeneficiary(userId, { page, limit }) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      referral_income_model_1.ReferralIncome.find({ beneficiaryUser: userId })
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      referral_income_model_1.ReferralIncome.countDocuments({
        beneficiaryUser: userId,
      }).exec(),
    ]);
    return { items, total };
  }
}
exports.ReferralIncomeRepository = ReferralIncomeRepository;

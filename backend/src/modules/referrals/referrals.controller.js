"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralsController = void 0;
const api_response_1 = require("../../shared/responses/api-response");
class ReferralsController {
  referralService;
  constructor(referralService) {
    this.referralService = referralService;
  }
  direct = async (req, res) => {
    const referrals = await this.referralService.getDirectReferrals(
      req.user.id,
    );
    (0, api_response_1.sendSuccess)(res, referrals);
  };
  tree = async (req, res) => {
    const tree = await this.referralService.getReferralTree(req.user.id);
    (0, api_response_1.sendSuccess)(res, tree);
  };
  incomeHistory = async (req, res) => {
    const { page, limit } = req.query;
    const result = await this.referralService.listMyReferralIncome(
      req.user.id,
      { page, limit },
    );
    (0, api_response_1.sendSuccess)(res, result);
  };
}
exports.ReferralsController = ReferralsController;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.referralsRouter = exports.referralsController = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const users_repository_1 = require("../users/users.repository");
const wallet_repository_1 = require("../wallet/wallet.repository");
const wallet_service_1 = require("../wallet/wallet.service");
const referral_income_repository_1 = require("./referral-income.repository");
const referrals_service_1 = require("./referrals.service");
const referrals_controller_1 = require("./referrals.controller");
const referralService = new referrals_service_1.ReferralService(
  new users_repository_1.UsersRepository(),
  new referral_income_repository_1.ReferralIncomeRepository(),
  new wallet_service_1.WalletService(
    new wallet_repository_1.WalletRepository(),
  ),
);
exports.referralsController = new referrals_controller_1.ReferralsController(
  referralService,
);
exports.referralsRouter = (0, express_1.Router)();
exports.referralsRouter.use(auth_middleware_1.authMiddleware);
exports.referralsRouter.get(
  "/direct",
  (0, async_handler_util_1.asyncHandler)(exports.referralsController.direct),
);
exports.referralsRouter.get(
  "/tree",
  (0, async_handler_util_1.asyncHandler)(exports.referralsController.tree),
);

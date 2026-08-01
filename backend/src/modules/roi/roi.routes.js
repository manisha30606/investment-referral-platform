"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roiRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const validate_middleware_1 = require("../../shared/middlewares/validate.middleware");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const investments_repository_1 = require("../investments/investments.repository");
const users_repository_1 = require("../users/users.repository");
const wallet_repository_1 = require("../wallet/wallet.repository");
const wallet_service_1 = require("../wallet/wallet.service");
const referral_income_repository_1 = require("../referrals/referral-income.repository");
const referrals_service_1 = require("../referrals/referrals.service");
const roi_history_repository_1 = require("./roi-history.repository");
const roi_service_1 = require("./roi.service");
const roi_controller_1 = require("./roi.controller");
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
const roiController = new roi_controller_1.ROIController(roiService);
exports.roiRouter = (0, express_1.Router)();
exports.roiRouter.use(auth_middleware_1.authMiddleware);
exports.roiRouter.get(
  "/",
  (0, validate_middleware_1.validate)(
    pagination_dto_1.paginationSchema,
    "query",
  ),
  (0, async_handler_util_1.asyncHandler)(roiController.list),
);

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.referralIncomeHistoryRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const validate_middleware_1 = require("../../shared/middlewares/validate.middleware");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const referrals_routes_1 = require("./referrals.routes");

exports.referralIncomeHistoryRouter = (0, express_1.Router)();
exports.referralIncomeHistoryRouter.use(auth_middleware_1.authMiddleware);
exports.referralIncomeHistoryRouter.get(
  "/",
  (0, validate_middleware_1.validate)(
    pagination_dto_1.paginationSchema,
    "query",
  ),
  (0, async_handler_util_1.asyncHandler)(
    referrals_routes_1.referralsController.incomeHistory,
  ),
);

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.investmentsRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const validate_middleware_1 = require("../../shared/middlewares/validate.middleware");
const users_repository_1 = require("../users/users.repository");
const roi_history_repository_1 = require("../roi/roi-history.repository");
const investments_controller_1 = require("./investments.controller");
const investments_repository_1 = require("./investments.repository");
const investments_service_1 = require("./investments.service");
const plans_repository_1 = require("./plans.repository");
const create_investment_dto_1 = require("./dto/create-investment.dto");
const pagination_dto_1 = require("../../shared/dto/pagination.dto");
const investmentsService = new investments_service_1.InvestmentsService(
  new investments_repository_1.InvestmentsRepository(),
  new plans_repository_1.PlansRepository(),
  new users_repository_1.UsersRepository(),
  new roi_history_repository_1.ROIHistoryRepository(),
);
const investmentsController =
  new investments_controller_1.InvestmentsController(investmentsService);
exports.investmentsRouter = (0, express_1.Router)();
exports.investmentsRouter.use(auth_middleware_1.authMiddleware);
exports.investmentsRouter.post(
  "/",
  (0, validate_middleware_1.validate)(
    create_investment_dto_1.createInvestmentSchema,
  ),
  (0, async_handler_util_1.asyncHandler)(investmentsController.create),
);
exports.investmentsRouter.get(
  "/",
  (0, validate_middleware_1.validate)(
    pagination_dto_1.paginationSchema,
    "query",
  ),
  (0, async_handler_util_1.asyncHandler)(investmentsController.list),
);
exports.investmentsRouter.get(
  "/:id",
  (0, async_handler_util_1.asyncHandler)(investmentsController.getById),
);
exports.investmentsRouter.patch(
  "/:id/cancel",
  (0, async_handler_util_1.asyncHandler)(investmentsController.cancel),
);

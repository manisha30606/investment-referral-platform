"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const users_repository_1 = require("../users/users.repository");
const dashboard_service_1 = require("./dashboard.service");
const dashboard_controller_1 = require("./dashboard.controller");
const dashboardService = new dashboard_service_1.DashboardService(
  new users_repository_1.UsersRepository(),
);
const dashboardController = new dashboard_controller_1.DashboardController(
  dashboardService,
);
exports.dashboardRouter = (0, express_1.Router)();
exports.dashboardRouter.use(auth_middleware_1.authMiddleware);
exports.dashboardRouter.get(
  "/summary",
  (0, async_handler_util_1.asyncHandler)(dashboardController.summary),
);

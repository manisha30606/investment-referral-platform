"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.plansRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const plans_repository_1 = require("./plans.repository");
const plans_service_1 = require("./plans.service");
const plans_controller_1 = require("./plans.controller");
const plansController = new plans_controller_1.PlansController(
  new plans_service_1.PlansService(new plans_repository_1.PlansRepository()),
);
exports.plansRouter = (0, express_1.Router)();
exports.plansRouter.use(auth_middleware_1.authMiddleware);
exports.plansRouter.get(
  "/",
  (0, async_handler_util_1.asyncHandler)(plansController.list),
);

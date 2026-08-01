"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const express_rate_limit_1 = require("express-rate-limit");
const helmet_1 = __importDefault(require("helmet"));
const auth_routes_1 = require("./modules/auth/auth.routes");
const users_routes_1 = require("./modules/users/users.routes");
const investments_routes_1 = require("./modules/investments/investments.routes");
const plans_routes_1 = require("./modules/investments/plans.routes");
const dashboard_routes_1 = require("./modules/dashboard/dashboard.routes");
const referrals_routes_1 = require("./modules/referrals/referrals.routes");
const referral_income_history_routes_1 = require("./modules/referrals/referral-income-history.routes");
const roi_routes_1 = require("./modules/roi/roi.routes");
const error_handler_middleware_1 = require("./shared/middlewares/error-handler.middleware");
const api_response_1 = require("./shared/responses/api-response");
function createApp() {
  const app = (0, express_1.default)();
  app.use((0, helmet_1.default)());
  app.use((0, cors_1.default)());
  app.use(express_1.default.json());
  app.use((0, cookie_parser_1.default)());
  app.use(
    (0, express_rate_limit_1.rateLimit)({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  app.get("/health", (_req, res) => {
    (0, api_response_1.sendSuccess)(res, {
      status: "ok",
      timestamp: new Date().toISOString(),
    });
  });
  app.use("/api/auth", auth_routes_1.authRouter);
  app.use("/api/users", users_routes_1.usersRouter);
  app.use("/api/investments", investments_routes_1.investmentsRouter);
  app.use("/api/plans", plans_routes_1.plansRouter);
  app.use("/api/dashboard", dashboard_routes_1.dashboardRouter);
  app.use("/api/referrals", referrals_routes_1.referralsRouter);
  app.use(
    "/api/referral-income-history",
    referral_income_history_routes_1.referralIncomeHistoryRouter,
  );
  app.use("/api/roi-history", roi_routes_1.roiRouter);
  app.use(error_handler_middleware_1.notFoundHandler);
  app.use(error_handler_middleware_1.errorHandler);
  return app;
}

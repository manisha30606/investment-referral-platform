"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const api_response_1 = require("../../shared/responses/api-response");
class DashboardController {
  dashboardService;
  constructor(dashboardService) {
    this.dashboardService = dashboardService;
  }
  summary = async (req, res) => {
    const summary = await this.dashboardService.getSummary(req.user.id);
    (0, api_response_1.sendSuccess)(res, summary);
  };
}
exports.DashboardController = DashboardController;

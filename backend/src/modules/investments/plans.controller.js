"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlansController = void 0;
const api_response_1 = require("../../shared/responses/api-response");
class PlansController {
  plansService;
  constructor(plansService) {
    this.plansService = plansService;
  }
  list = async (_req, res) => {
    const plans = await this.plansService.listActivePlans();
    (0, api_response_1.sendSuccess)(res, plans);
  };
}
exports.PlansController = PlansController;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestmentsController = void 0;
const api_response_1 = require("../../shared/responses/api-response");
class InvestmentsController {
  investmentsService;
  constructor(investmentsService) {
    this.investmentsService = investmentsService;
  }
  create = async (req, res) => {
    const dto = req.body;
    const investment = await this.investmentsService.createInvestment(
      req.user.id,
      dto,
    );
    (0, api_response_1.sendSuccess)(res, investment, 201);
  };
  list = async (req, res) => {
    const { page, limit } = req.query;
    const result = await this.investmentsService.listMyInvestments(
      req.user.id,
      { page, limit },
    );
    (0, api_response_1.sendSuccess)(res, result);
  };
  getById = async (req, res) => {
    const detail = await this.investmentsService.getInvestmentDetail(
      req.user.id,
      req.params.id,
    );
    (0, api_response_1.sendSuccess)(res, detail);
  };
  cancel = async (req, res) => {
    const investment = await this.investmentsService.cancelInvestment(
      req.user.id,
      req.params.id,
    );
    (0, api_response_1.sendSuccess)(res, investment);
  };
}
exports.InvestmentsController = InvestmentsController;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROIController = void 0;
const api_response_1 = require("../../shared/responses/api-response");
class ROIController {
  roiService;
  constructor(roiService) {
    this.roiService = roiService;
  }
  list = async (req, res) => {
    const { page, limit } = req.query;
    const result = await this.roiService.listMyROIHistory(req.user.id, {
      page,
      limit,
    });
    (0, api_response_1.sendSuccess)(res, result);
  };
}
exports.ROIController = ROIController;

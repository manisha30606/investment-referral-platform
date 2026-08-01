"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlansRepository = void 0;
const plan_model_1 = require("./models/plan.model");
class PlansRepository {
  findById(id) {
    return plan_model_1.Plan.findById(id).exec();
  }
  findActive() {
    return plan_model_1.Plan.find({ isActive: true })
      .sort({ minAmount: 1 })
      .exec();
  }
}
exports.PlansRepository = PlansRepository;

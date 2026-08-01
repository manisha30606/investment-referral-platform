"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestmentsRepository = void 0;
const investment_model_1 = require("./models/investment.model");
class InvestmentsRepository {
  async create(attrs, session) {
    const created = await investment_model_1.Investment.create([attrs], {
      session,
    });
    return created[0];
  }
  async findByUser(userId, { page, limit }) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      investment_model_1.Investment.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      investment_model_1.Investment.countDocuments({ user: userId }).exec(),
    ]);
    return { items, total };
  }
  async markROIProcessed(investmentId, updates, session) {
    await investment_model_1.Investment.updateOne(
      { _id: investmentId },
      { $set: updates },
      { session },
    ).exec();
  }
  // Uses the {status, endDate} index — this is the cron's daily scan.
  findActiveForROI(day) {
    return investment_model_1.Investment.find({
      status: "Active",
      endDate: { $gte: day },
    }).exec();
  }
  findByIdForUser(id, userId) {
    return investment_model_1.Investment.findOne({
      _id: id,
      user: userId,
    }).exec();
  }

  cancelIfActive(id, userId) {
    return investment_model_1.Investment.findOneAndUpdate(
      { _id: id, user: userId, status: "Active" },
      { $set: { status: "Cancelled" } },
      { new: true },
    ).exec();
  }
}
exports.InvestmentsRepository = InvestmentsRepository;

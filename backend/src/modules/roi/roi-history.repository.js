"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROIHistoryRepository = void 0;
const mongoose_1 = require("mongoose");
const roi_history_model_1 = require("./models/roi-history.model");
class ROIHistoryRepository {
  async create(attrs, session) {
    const created = await roi_history_model_1.ROIHistory.create([attrs], {
      session,
    });
    return created[0];
  }
  async findByUser(userId, { page, limit }) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      roi_history_model_1.ROIHistory.find({ user: userId })
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      roi_history_model_1.ROIHistory.countDocuments({ user: userId }).exec(),
    ]);
    return { items, total };
  }
  async sumByInvestment(investmentId) {
    const [result] = await roi_history_model_1.ROIHistory.aggregate([
      { $match: { investment: new mongoose_1.Types.ObjectId(investmentId) } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    return result?.total ?? 0;
  }
}
exports.ROIHistoryRepository = ROIHistoryRepository;

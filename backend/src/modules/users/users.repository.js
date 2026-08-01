"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersRepository = void 0;
const mongoose_1 = require("mongoose");
const users_model_1 = require("./users.model");
class UsersRepository {
  async createUser(attrs, session) {
    const created = await users_model_1.User.create([attrs], { session });

    return created[0];
  }
  findByEmail(email) {
    return users_model_1.User.findOne({ email }).exec();
  }
  findByEmailWithPassword(email) {
    return users_model_1.User.findOne({ email }).select("+passwordHash").exec();
  }
  findByIdWithPassword(id) {
    return users_model_1.User.findById(id).select("+passwordHash").exec();
  }
  async updatePasswordHash(userId, passwordHash) {
    await users_model_1.User.updateOne(
      { _id: userId },
      { $set: { passwordHash } },
    ).exec();
  }
  findByMobile(mobile) {
    return users_model_1.User.findOne({ mobile }).exec();
  }
  findByReferralCode(referralCode) {
    return users_model_1.User.findOne({ referralCode }).exec();
  }
  findById(id, session) {
    return users_model_1.User.findById(id)
      .session(session ?? null)
      .exec();
  }
  async incrementTotalInvestment(userId, amount, session) {
    await users_model_1.User.updateOne(
      { _id: userId },
      { $inc: { totalInvestment: amount } },
      { session },
    ).exec();
  }
  updateProfile(userId, updates) {
    return users_model_1.User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true },
    ).exec();
  }
  findByReferredBy(userId) {
    return users_model_1.User.find({ referredBy: userId }).exec();
  }

  async findDescendants(userId) {
    const [result] = await users_model_1.User.aggregate([
      { $match: { _id: new mongoose_1.Types.ObjectId(userId) } },
      {
        $graphLookup: {
          from: "users",
          startWith: "$_id",
          connectFromField: "_id",
          connectToField: "referredBy",
          as: "descendants",
        },
      },
      { $project: { descendants: { _id: 1, name: 1, referredBy: 1 } } },
    ]);
    return result?.descendants ?? [];
  }
}
exports.UsersRepository = UsersRepository;

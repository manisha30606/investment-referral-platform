"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefreshTokenRepository = void 0;
const refresh_token_model_1 = require("./models/refresh-token.model");
class RefreshTokenRepository {
  create(attrs) {
    return refresh_token_model_1.RefreshToken.create(attrs);
  }
  findActiveByHash(tokenHash) {
    return refresh_token_model_1.RefreshToken.findOne({
      tokenHash,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    }).exec();
  }
  async revoke(id) {
    await refresh_token_model_1.RefreshToken.updateOne(
      { _id: id },
      { $set: { isRevoked: true } },
    ).exec();
  }
  async revokeMany(ids) {
    if (ids.length === 0) return;
    await refresh_token_model_1.RefreshToken.updateMany(
      { _id: { $in: ids } },
      { $set: { isRevoked: true } },
    ).exec();
  }
}
exports.RefreshTokenRepository = RefreshTokenRepository;

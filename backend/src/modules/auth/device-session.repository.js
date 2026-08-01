"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceSessionRepository = void 0;
const device_session_model_1 = require("./models/device-session.model");
class DeviceSessionRepository {
    create(attrs) {
        return device_session_model_1.DeviceSession.create(attrs);
    }
    findActiveByRefreshToken(refreshTokenId) {
        return device_session_model_1.DeviceSession.findOne({ refreshToken: refreshTokenId, isRevoked: false }).exec();
    }
    findActiveByUser(userId) {
        return device_session_model_1.DeviceSession.find({ user: userId, isRevoked: false }).sort({ lastUsedAt: -1 }).exec();
    }
    findActiveById(id, userId) {
        return device_session_model_1.DeviceSession.findOne({ _id: id, user: userId, isRevoked: false }).exec();
    }
    async rotateRefreshToken(id, newRefreshTokenId, ipAddress) {
        await device_session_model_1.DeviceSession.updateOne({ _id: id }, { $set: { refreshToken: newRefreshTokenId, lastUsedAt: new Date(), ...(ipAddress ? { ipAddress } : {}) } }).exec();
    }
    async revoke(id) {
        await device_session_model_1.DeviceSession.updateOne({ _id: id }, { $set: { isRevoked: true } }).exec();
    }
    async revokeAllForUserExcept(userId, exceptId) {
        await device_session_model_1.DeviceSession.updateMany({ user: userId, isRevoked: false, ...(exceptId ? { _id: { $ne: exceptId } } : {}) }, { $set: { isRevoked: true } }).exec();
    }
}
exports.DeviceSessionRepository = DeviceSessionRepository;

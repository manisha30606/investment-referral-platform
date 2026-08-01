"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceSession = void 0;
const mongoose_1 = require("mongoose");
const deviceSessionSchema = new mongoose_1.Schema({
    user: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    refreshToken: { type: mongoose_1.Schema.Types.ObjectId, ref: 'RefreshToken', required: true },
    deviceName: { type: String, default: null },
    browser: { type: String, default: null },
    ipAddress: { type: String, default: null },
    isRevoked: { type: Boolean, default: false },
    lastUsedAt: { type: Date, default: Date.now },
}, { timestamps: true });
deviceSessionSchema.index({ user: 1, isRevoked: 1 });
deviceSessionSchema.index({ refreshToken: 1 }, { unique: true });
exports.DeviceSession = (0, mongoose_1.model)('DeviceSession', deviceSessionSchema);

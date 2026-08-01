"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginHistory = void 0;
const mongoose_1 = require("mongoose");
const loginHistorySchema = new mongoose_1.Schema({
    user: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    loginAt: { type: Date, required: true, default: Date.now },
    ipAddress: { type: String, default: null },
    userAgent: { type: String, default: null },
});
loginHistorySchema.index({ user: 1, loginAt: -1 });
exports.LoginHistory = (0, mongoose_1.model)('LoginHistory', loginHistorySchema);

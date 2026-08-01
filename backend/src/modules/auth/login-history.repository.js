"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginHistoryRepository = void 0;
const login_history_model_1 = require("./models/login-history.model");
class LoginHistoryRepository {
    create(attrs) {
        return login_history_model_1.LoginHistory.create({ ...attrs, loginAt: new Date() });
    }
}
exports.LoginHistoryRepository = LoginHistoryRepository;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const validate_middleware_1 = require("../../shared/middlewares/validate.middleware");
const users_repository_1 = require("../users/users.repository");
const users_service_1 = require("../users/users.service");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const login_history_repository_1 = require("./login-history.repository");
const refresh_token_repository_1 = require("./refresh-token.repository");
const device_session_repository_1 = require("./device-session.repository");
const login_dto_1 = require("./dto/login.dto");
const register_dto_1 = require("./dto/register.dto");
const change_password_dto_1 = require("./dto/change-password.dto");
const usersRepository = new users_repository_1.UsersRepository();
const usersService = new users_service_1.UsersService(usersRepository);
const authService = new auth_service_1.AuthService(
  usersRepository,
  usersService,
  new refresh_token_repository_1.RefreshTokenRepository(),
  new login_history_repository_1.LoginHistoryRepository(),
  new device_session_repository_1.DeviceSessionRepository(),
);
const authController = new auth_controller_1.AuthController(authService);
exports.authRouter = (0, express_1.Router)();
exports.authRouter.post(
  "/register",
  (0, validate_middleware_1.validate)(register_dto_1.registerSchema),
  (0, async_handler_util_1.asyncHandler)(authController.register),
);
exports.authRouter.post(
  "/login",
  (0, validate_middleware_1.validate)(login_dto_1.loginSchema),
  (0, async_handler_util_1.asyncHandler)(authController.login),
);
exports.authRouter.post(
  "/refresh",
  (0, async_handler_util_1.asyncHandler)(authController.refresh),
);
exports.authRouter.post(
  "/logout",
  auth_middleware_1.authMiddleware,
  (0, async_handler_util_1.asyncHandler)(authController.logout),
);
exports.authRouter.get(
  "/sessions",
  auth_middleware_1.authMiddleware,
  (0, async_handler_util_1.asyncHandler)(authController.listSessions),
);
exports.authRouter.delete(
  "/sessions/:id",
  auth_middleware_1.authMiddleware,
  (0, async_handler_util_1.asyncHandler)(authController.revokeSession),
);
exports.authRouter.post(
  "/change-password",
  auth_middleware_1.authMiddleware,
  (0, validate_middleware_1.validate)(
    change_password_dto_1.changePasswordSchema,
  ),
  (0, async_handler_util_1.asyncHandler)(authController.changePassword),
);

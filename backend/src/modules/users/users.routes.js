"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../shared/middlewares/auth.middleware");
const async_handler_util_1 = require("../../shared/middlewares/async-handler.util");
const validate_middleware_1 = require("../../shared/middlewares/validate.middleware");
const users_repository_1 = require("./users.repository");
const users_service_1 = require("./users.service");
const users_controller_1 = require("./users.controller");
const update_profile_dto_1 = require("./dto/update-profile.dto");
const usersController = new users_controller_1.UsersController(
  new users_service_1.UsersService(new users_repository_1.UsersRepository()),
);
exports.usersRouter = (0, express_1.Router)();
exports.usersRouter.use(auth_middleware_1.authMiddleware);
exports.usersRouter.get(
  "/me",
  (0, async_handler_util_1.asyncHandler)(usersController.me),
);
exports.usersRouter.patch(
  "/me",
  (0, validate_middleware_1.validate)(update_profile_dto_1.updateProfileSchema),
  (0, async_handler_util_1.asyncHandler)(usersController.updateMe),
);

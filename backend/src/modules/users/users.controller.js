"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = void 0;
const api_response_1 = require("../../shared/responses/api-response");
class UsersController {
  usersService;
  constructor(usersService) {
    this.usersService = usersService;
  }
  me = async (req, res) => {
    const profile = await this.usersService.getProfile(req.user.id);
    (0, api_response_1.sendSuccess)(res, profile);
  };
  updateMe = async (req, res) => {
    const dto = req.body;
    const profile = await this.usersService.updateProfile(req.user.id, dto);
    (0, api_response_1.sendSuccess)(res, profile);
  };
}
exports.UsersController = UsersController;

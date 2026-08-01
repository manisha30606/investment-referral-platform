"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const env_1 = require("../../shared/config/env");
const app_error_1 = require("../../shared/errors/app-error");
const api_response_1 = require("../../shared/responses/api-response");
const jwt_util_1 = require("../../shared/security/jwt.util");
const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_COOKIE_PATH = "/api/auth";
function refreshCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    secure: env_1.env.nodeEnv === "production",
    sameSite: "lax",
    domain: env_1.env.cookieDomain,
    path: REFRESH_COOKIE_PATH,
    expires: expiresAt,
  };
}
function readRefreshCookie(req) {
  return req.cookies[REFRESH_COOKIE_NAME] ?? null;
}
class AuthController {
  authService;
  constructor(authService) {
    this.authService = authService;
  }
  register = async (req, res) => {
    const dto = req.body;
    const user = await this.authService.registerUser(dto);
    (0, api_response_1.sendSuccess)(
      res,
      {
        id: user.id,
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
      },
      201,
    );
  };
  login = async (req, res) => {
    const dto = req.body;
    const result = await this.authService.loginUser(dto, {
      ipAddress: req.ip ?? null,
      userAgent: req.headers["user-agent"] ?? null,
    });
    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      refreshCookieOptions((0, jwt_util_1.getTokenExpiry)(result.refreshToken)),
    );
    (0, api_response_1.sendSuccess)(res, {
      accessToken: result.accessToken,
      user: result.user,
    });
  };
  refresh = async (req, res) => {
    const rawRefreshToken = readRefreshCookie(req);
    if (!rawRefreshToken) {
      throw new app_error_1.UnauthorizedError("Missing refresh token");
    }
    const tokens = await this.authService.refreshTokens(rawRefreshToken, {
      ipAddress: req.ip ?? null,
      userAgent: req.headers["user-agent"] ?? null,
    });
    res.cookie(
      REFRESH_COOKIE_NAME,
      tokens.refreshToken,
      refreshCookieOptions((0, jwt_util_1.getTokenExpiry)(tokens.refreshToken)),
    );
    (0, api_response_1.sendSuccess)(res, { accessToken: tokens.accessToken });
  };
  logout = async (req, res) => {
    const rawRefreshToken = readRefreshCookie(req);
    if (rawRefreshToken) {
      await this.authService.logoutUser(rawRefreshToken);
    }
    res.clearCookie(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
    (0, api_response_1.sendSuccess)(res, { loggedOut: true });
  };

  listSessions = async (req, res) => {
    const sessions = await this.authService.listSessions(
      req.user.id,
      readRefreshCookie(req),
    );
    (0, api_response_1.sendSuccess)(res, sessions);
  };
  revokeSession = async (req, res) => {
    await this.authService.revokeSession(req.user.id, req.params.id);
    (0, api_response_1.sendSuccess)(res, { revoked: true });
  };
  changePassword = async (req, res) => {
    const dto = req.body;
    await this.authService.changePassword(
      req.user.id,
      dto,
      readRefreshCookie(req),
    );
    (0, api_response_1.sendSuccess)(res, { changed: true });
  };
}
exports.AuthController = AuthController;

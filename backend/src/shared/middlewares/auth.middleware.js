"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const app_error_1 = require("../errors/app-error");
const jwt_util_1 = require("../security/jwt.util");
function authMiddleware(req, _res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new app_error_1.UnauthorizedError(
      "Missing or malformed Authorization header",
    );
  }
  const token = header.slice("Bearer ".length);
  try {
    const payload = (0, jwt_util_1.verifyAccessToken)(token);
    req.user = { id: payload.sub };
    next();
  } catch {
    throw new app_error_1.UnauthorizedError("Invalid or expired access token");
  }
}

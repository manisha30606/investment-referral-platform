"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.verifyAccessToken = verifyAccessToken;
exports.signRefreshToken = signRefreshToken;
exports.verifyRefreshToken = verifyRefreshToken;
exports.getTokenExpiry = getTokenExpiry;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function signAccessToken(payload) {
  return jsonwebtoken_1.default.sign(payload, env_1.env.jwtAccessSecret, {
    expiresIn: env_1.env.accessTokenTtl,
  });
}
function verifyAccessToken(token) {
  return jsonwebtoken_1.default.verify(token, env_1.env.jwtAccessSecret);
}
function signRefreshToken(payload) {
  return jsonwebtoken_1.default.sign(payload, env_1.env.jwtRefreshSecret, {
    expiresIn: env_1.env.refreshTokenTtl,
  });
}
function verifyRefreshToken(token) {
  return jsonwebtoken_1.default.verify(token, env_1.env.jwtRefreshSecret);
}

function getTokenExpiry(token) {
  const decoded = jsonwebtoken_1.default.decode(token);
  return new Date(decoded.exp * 1000);
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
function sendSuccess(res, data, statusCode = 200) {
  const body = { success: true, data, error: null };
  res.status(statusCode).json(body);
}
function sendError(res, statusCode, code, message) {
  const body = { success: false, data: null, error: { code, message } };
  res.status(statusCode).json(body);
}

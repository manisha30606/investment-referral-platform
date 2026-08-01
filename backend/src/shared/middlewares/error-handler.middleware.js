"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = notFoundHandler;
exports.errorHandler = errorHandler;
const app_error_1 = require("../errors/app-error");
const api_response_1 = require("../responses/api-response");
function notFoundHandler(req, res) {
  (0, api_response_1.sendError)(
    res,
    404,
    "ROUTE_NOT_FOUND",
    `No route for ${req.method} ${req.originalUrl}`,
  );
}
function errorHandler(err, _req, res, _next) {
  if (err instanceof app_error_1.AppError) {
    (0, api_response_1.sendError)(res, err.statusCode, err.code, err.message);
    return;
  }
  console.error(err);
  (0, api_response_1.sendError)(
    res,
    500,
    "INTERNAL_ERROR",
    "An unexpected error occurred",
  );
}

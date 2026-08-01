"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnauthorizedError =
  exports.ValidationError =
  exports.ConflictError =
  exports.NotFoundError =
  exports.AppError =
    void 0;
class AppError extends Error {
  isOperational = true;
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
exports.AppError = AppError;
class NotFoundError extends AppError {
  statusCode = 404;
  code = "NOT_FOUND";
}
exports.NotFoundError = NotFoundError;
class ConflictError extends AppError {
  statusCode = 409;
  code = "CONFLICT";
}
exports.ConflictError = ConflictError;
class ValidationError extends AppError {
  statusCode = 422;
  code = "VALIDATION_ERROR";
}
exports.ValidationError = ValidationError;
class UnauthorizedError extends AppError {
  statusCode = 401;
  code = "UNAUTHORIZED";
}
exports.UnauthorizedError = UnauthorizedError;

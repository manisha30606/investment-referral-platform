"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDuplicateKeyError = isDuplicateKeyError;
exports.getDuplicateKeyField = getDuplicateKeyField;

function isDuplicateKeyError(err) {
  return typeof err === "object" && err !== null && err.code === 11000;
}
function getDuplicateKeyField(err) {
  if (!isDuplicateKeyError(err)) return null;
  const field = Object.keys(err.keyPattern ?? {})[0];
  return field ?? null;
}

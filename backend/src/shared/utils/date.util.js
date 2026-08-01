"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MS_PER_DAY = void 0;
exports.toDateOnly = toDateOnly;
exports.MS_PER_DAY = 24 * 60 * 60 * 1000;

function toDateOnly(date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

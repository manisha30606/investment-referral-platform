"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDatabase = connectDatabase;
exports.disconnectDatabase = disconnectDatabase;
exports.ensureIndexes = ensureIndexes;
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("../config/env");

async function retry(fn, attempts = 5, delayMs = 0) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (delayMs > 0)
        await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastErr;
}
async function connectDatabase() {
  mongoose_1.default.set("strictQuery", true);
  await retry(
    async () => {
      try {
        await mongoose_1.default.connect(env_1.env.mongodbUri);
      } catch (err) {
        await mongoose_1.default.disconnect().catch(() => {});
        throw err;
      }
    },
    5,
    800,
  );
}
async function disconnectDatabase() {
  await mongoose_1.default.disconnect();
}

async function ensureIndexes() {
  for (const model of Object.values(mongoose_1.default.connection.models)) {
    await retry(() => model.init(), 8, 1000);
  }
}

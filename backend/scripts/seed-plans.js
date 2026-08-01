"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const plan_model_1 = require("../src/modules/investments/models/plan.model");
const PLANS = [
  {
    name: "Starter",
    dailyROIPercent: 1,
    durationDays: 30,
    minAmount: 1000,
    maxAmount: 50000,
    isActive: true,
  },
  {
    name: "Growth",
    dailyROIPercent: 1.5,
    durationDays: 60,
    minAmount: 50000,
    maxAmount: 200000,
    isActive: true,
  },
  {
    name: "Premium",
    dailyROIPercent: 2,
    durationDays: 90,
    minAmount: 200000,
    maxAmount: 1000000,
    isActive: true,
  },
];
async function main() {
  await mongoose_1.default.connect(process.env.MONGODB_URI);
  for (const plan of PLANS) {
    await plan_model_1.Plan.updateOne(
      { name: plan.name },
      { $set: plan },
      { upsert: true },
    );
  }

  await mongoose_1.default.disconnect();
}
main().catch((err) => {
  console.error("seed-plans failed", err);
  process.exit(1);
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

require("dotenv/config");
const connection_1 = require("../src/shared/database/connection");
const investment_model_1 = require("../src/modules/investments/models/investment.model");
const plan_model_1 = require("../src/modules/investments/models/plan.model");
function snapshotKey(snapshot) {
  return `${snapshot.dailyROIPercent}:${snapshot.durationDays}`;
}
async function main() {
  await (0, connection_1.connectDatabase)();
  const existingPlans = await plan_model_1.Plan.find({});
  const planIdsInUse = new Set(existingPlans.map((p) => p.id));
  const planBySnapshot = new Map(existingPlans.map((p) => [snapshotKey(p), p]));
  const investments = await investment_model_1.Investment.find({});
  const orphaned = investments.filter(
    (inv) => !planIdsInUse.has(inv.plan.toString()),
  );

  if (orphaned.length === 0) {
    await (0, connection_1.disconnectDatabase)();
    return;
  }

  // Group by snapshot so investments sharing terms link to one Plan, not one each.

  const groups = new Map();
  for (const inv of orphaned) {
    const key = snapshotKey(inv.planSnapshot);
    const group = groups.get(key) ?? [];
    group.push(inv);
    groups.set(key, group);
  }
  let plansCreated = 0;
  let investmentsFixed = 0;
  for (const [key, group] of groups) {
    let plan = planBySnapshot.get(key);
    if (!plan) {
      const { dailyROIPercent, durationDays } = group[0].planSnapshot;
      const amounts = group.map((inv) => inv.amount);
      plan = await plan_model_1.Plan.create({
        name: `Legacy Plan (${dailyROIPercent}%/${durationDays}d)`,
        dailyROIPercent,
        durationDays,
        minAmount: Math.min(...amounts),
        maxAmount: Math.max(...amounts),
        // Not offered to new investors — exists only so these investments resolve.
        isActive: false,
      });
      planBySnapshot.set(key, plan);
      plansCreated++;
    }

    for (const inv of group) {
      inv.plan = plan._id;
      await inv.save();
      investmentsFixed++;
    }
  }

  await (0, connection_1.disconnectDatabase)();
}
main().catch((err) => {
  console.error("backfill-investment-plans failed", err);
  process.exit(1);
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createInvestmentSchema = void 0;
const zod_1 = require("zod");
exports.createInvestmentSchema = zod_1.z.object({
  planId: zod_1.z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "planId must be a valid ObjectId"),
  amount: zod_1.z.coerce.number().positive(),
});

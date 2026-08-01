"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfileSchema = void 0;
const zod_1 = require("zod");
exports.updateProfileSchema = zod_1.z
  .object({
    name: zod_1.z.string().trim().min(2).max(100).optional(),
    mobile: zod_1.z
      .string()
      .trim()
      .regex(
        /^\+?[0-9]{10,15}$/,
        "Mobile must be 10-15 digits, optionally prefixed with +",
      )
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.mobile !== undefined, {
    message: "Provide at least one of: name, mobile",
  });

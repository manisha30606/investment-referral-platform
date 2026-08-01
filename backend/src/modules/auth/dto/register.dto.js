"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(100),
    email: zod_1.z.string().trim().toLowerCase().email(),
    mobile: zod_1.z
        .string()
        .trim()
        .regex(/^\+?[0-9]{10,15}$/, 'Mobile must be 10-15 digits, optionally prefixed with +'),
    password: zod_1.z.string().min(8).max(72), // bcrypt silently truncates beyond 72 bytes
    referralCode: zod_1.z.string().trim().optional(),
});

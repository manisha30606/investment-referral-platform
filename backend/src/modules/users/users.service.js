"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const node_crypto_1 = require("node:crypto");
const app_error_1 = require("../../shared/errors/app-error");
const mongo_errors_util_1 = require("../../shared/database/mongo-errors.util");
const REFERRAL_CODE_LENGTH = 8;
const REFERRAL_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I — avoids user-facing ambiguity
const MAX_REFERRAL_CODE_ATTEMPTS = 5;

function toProfile(user) {
  const { createdAt } = user;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    referralCode: user.referralCode,
    accountStatus: user.accountStatus,
    createdAt,
  };
}
class UsersService {
  usersRepository;
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }
  generateReferralCode() {
    const bytes = (0, node_crypto_1.randomBytes)(REFERRAL_CODE_LENGTH);
    let code = "";
    for (let i = 0; i < REFERRAL_CODE_LENGTH; i++) {
      code += REFERRAL_CODE_ALPHABET[bytes[i] % REFERRAL_CODE_ALPHABET.length];
    }
    return code;
  }
  async generateUniqueReferralCode() {
    for (let attempt = 0; attempt < MAX_REFERRAL_CODE_ATTEMPTS; attempt++) {
      const code = this.generateReferralCode();
      const existing = await this.usersRepository.findByReferralCode(code);
      if (!existing) return code;
    }
    throw new app_error_1.ConflictError(
      "Could not generate a unique referral code, please retry",
    );
  }
  async resolveReferrer(referralCode) {
    const referrer =
      await this.usersRepository.findByReferralCode(referralCode);
    if (!referrer) {
      throw new app_error_1.ValidationError("Invalid referral code");
    }
    return referrer;
  }
  async createUser(input) {
    const referralCode = await this.generateUniqueReferralCode();
    const ancestors = input.referrer
      ? [input.referrer._id, ...input.referrer.ancestors]
      : [];
    try {
      return await this.usersRepository.createUser({
        name: input.name,
        email: input.email,
        mobile: input.mobile,
        passwordHash: input.passwordHash,
        referralCode,
        referredBy: input.referrer ? input.referrer._id : null,
        ancestors,
        accountStatus: "Active",
        isDeleted: false,
        walletBalance: 0,
        totalROIEarned: 0,
        totalLevelIncomeEarned: 0,
        totalInvestment: 0,
      });
    } catch (err) {
      const field = (0, mongo_errors_util_1.getDuplicateKeyField)(err);
      if (field === "email")
        throw new app_error_1.ConflictError("Email is already registered");
      if (field === "mobile")
        throw new app_error_1.ConflictError(
          "Mobile number is already registered",
        );
      if (field === "referralCode")
        throw new app_error_1.ConflictError(
          "Referral code collision, please retry",
        );
      throw err;
    }
  }
  async getProfile(userId) {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new app_error_1.NotFoundError("User not found");
    }
    return toProfile(user);
  }
  async updateProfile(userId, dto) {
    const updates = {};
    if (dto.name !== undefined) updates.name = dto.name;
    if (dto.mobile !== undefined) updates.mobile = dto.mobile;
    try {
      const user = await this.usersRepository.updateProfile(userId, updates);
      if (!user) {
        throw new app_error_1.NotFoundError("User not found");
      }
      return toProfile(user);
    } catch (err) {
      if (err instanceof app_error_1.NotFoundError) throw err;
      const field = (0, mongo_errors_util_1.getDuplicateKeyField)(err);
      if (field === "mobile")
        throw new app_error_1.ConflictError(
          "Mobile number is already registered",
        );
      throw err;
    }
  }
}
exports.UsersService = UsersService;

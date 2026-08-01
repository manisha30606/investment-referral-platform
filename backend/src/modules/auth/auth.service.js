"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const node_crypto_1 = require("node:crypto");
const app_error_1 = require("../../shared/errors/app-error");
const password_util_1 = require("../../shared/security/password.util");
const hash_token_util_1 = require("../../shared/security/hash-token.util");
const user_agent_util_1 = require("../../shared/security/user-agent.util");
const jwt_util_1 = require("../../shared/security/jwt.util");
class AuthService {
  usersRepository;
  usersService;
  refreshTokenRepository;
  loginHistoryRepository;
  deviceSessionRepository;
  constructor(
    usersRepository,
    usersService,
    refreshTokenRepository,
    loginHistoryRepository,
    deviceSessionRepository,
  ) {
    this.usersRepository = usersRepository;
    this.usersService = usersService;
    this.refreshTokenRepository = refreshTokenRepository;
    this.loginHistoryRepository = loginHistoryRepository;
    this.deviceSessionRepository = deviceSessionRepository;
  }
  async registerUser(dto) {
    const referrer = dto.referralCode
      ? await this.usersService.resolveReferrer(dto.referralCode)
      : null;
    const passwordHash = await (0, password_util_1.hashPassword)(dto.password);
    return this.usersService.createUser({
      name: dto.name,
      email: dto.email,
      mobile: dto.mobile,
      passwordHash,
      referrer,
    });
  }
  async loginUser(dto, meta) {
    const user = await this.usersRepository.findByEmailWithPassword(dto.email);
    if (!user) {
      throw new app_error_1.UnauthorizedError("Invalid email or password");
    }
    const passwordMatches = await (0, password_util_1.comparePassword)(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new app_error_1.UnauthorizedError("Invalid email or password");
    }
    const tokens = await this.issueTokenPair(user.id);
    await this.loginHistoryRepository.create({
      user: user.id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
    const { browser, deviceName } = (0, user_agent_util_1.parseUserAgent)(
      meta.userAgent,
    );
    await this.deviceSessionRepository.create({
      user: user.id,
      refreshToken: tokens.refreshTokenId,
      deviceName,
      browser,
      ipAddress: meta.ipAddress,
    });
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
      },
    };
  }
  async refreshTokens(rawRefreshToken, meta) {
    let payload;
    try {
      payload = (0, jwt_util_1.verifyRefreshToken)(rawRefreshToken);
    } catch {
      throw new app_error_1.UnauthorizedError(
        "Invalid or expired refresh token",
      );
    }
    const tokenHash = (0, hash_token_util_1.sha256Hex)(rawRefreshToken);
    const stored =
      await this.refreshTokenRepository.findActiveByHash(tokenHash);
    if (!stored) {
      throw new app_error_1.UnauthorizedError(
        "Refresh token has been revoked or reused",
      );
    }
    await this.refreshTokenRepository.revoke(stored.id);
    const tokens = await this.issueTokenPair(payload.sub);

    const deviceSession =
      await this.deviceSessionRepository.findActiveByRefreshToken(stored.id);
    if (deviceSession) {
      await this.deviceSessionRepository.rotateRefreshToken(
        deviceSession.id,
        tokens.refreshTokenId,
        meta.ipAddress,
      );
    }
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }
  async logoutUser(rawRefreshToken) {
    const tokenHash = (0, hash_token_util_1.sha256Hex)(rawRefreshToken);
    const stored =
      await this.refreshTokenRepository.findActiveByHash(tokenHash);
    if (stored) {
      await this.refreshTokenRepository.revoke(stored.id);
      const deviceSession =
        await this.deviceSessionRepository.findActiveByRefreshToken(stored.id);
      if (deviceSession) {
        await this.deviceSessionRepository.revoke(deviceSession.id);
      }
    }
  }
  async listSessions(userId, currentRawRefreshToken) {
    const sessions =
      await this.deviceSessionRepository.findActiveByUser(userId);
    const currentRefreshTokenId = await this.resolveRefreshTokenId(
      currentRawRefreshToken,
    );
    return sessions.map((s) => ({
      id: s.id,
      deviceName: s.deviceName,
      browser: s.browser,
      ipAddress: s.ipAddress,
      lastUsedAt: s.lastUsedAt.toISOString(),
      isCurrent:
        currentRefreshTokenId !== null &&
        s.refreshToken.toString() === currentRefreshTokenId,
    }));
  }
  async revokeSession(userId, sessionId) {
    const session = await this.deviceSessionRepository.findActiveById(
      sessionId,
      userId,
    );
    if (!session) {
      throw new app_error_1.NotFoundError("Session not found");
    }

    await this.deviceSessionRepository.revoke(session.id);
    await this.refreshTokenRepository.revoke(session.refreshToken.toString());
  }
  async changePassword(userId, dto, currentRawRefreshToken) {
    const user = await this.usersRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new app_error_1.UnauthorizedError("Invalid session");
    }
    const matches = await (0, password_util_1.comparePassword)(
      dto.currentPassword,
      user.passwordHash,
    );
    if (!matches) {
      throw new app_error_1.UnauthorizedError("Current password is incorrect");
    }
    const newHash = await (0, password_util_1.hashPassword)(dto.newPassword);
    await this.usersRepository.updatePasswordHash(userId, newHash);
    const currentRefreshTokenId = await this.resolveRefreshTokenId(
      currentRawRefreshToken,
    );
    const sessions =
      await this.deviceSessionRepository.findActiveByUser(userId);
    const currentSession = currentRefreshTokenId
      ? sessions.find(
          (s) => s.refreshToken.toString() === currentRefreshTokenId,
        )
      : undefined;
    const otherSessions = sessions.filter((s) => s.id !== currentSession?.id);
    await this.refreshTokenRepository.revokeMany(
      otherSessions.map((s) => s.refreshToken.toString()),
    );
    await this.deviceSessionRepository.revokeAllForUserExcept(
      userId,
      currentSession?.id ?? null,
    );
  }
  async resolveRefreshTokenId(rawRefreshToken) {
    if (!rawRefreshToken) return null;
    const stored = await this.refreshTokenRepository.findActiveByHash(
      (0, hash_token_util_1.sha256Hex)(rawRefreshToken),
    );
    return stored?.id ?? null;
  }
  async issueTokenPair(userId) {
    const accessToken = (0, jwt_util_1.signAccessToken)({ sub: userId });
    const refreshToken = (0, jwt_util_1.signRefreshToken)({
      sub: userId,
      jti: (0, node_crypto_1.randomUUID)(),
    });
    const stored = await this.refreshTokenRepository.create({
      user: userId,
      tokenHash: (0, hash_token_util_1.sha256Hex)(refreshToken),
      expiresAt: (0, jwt_util_1.getTokenExpiry)(refreshToken),
    });
    return { accessToken, refreshToken, refreshTokenId: stored.id };
  }
}
exports.AuthService = AuthService;

import { Inject, Injectable, Logger } from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { PrismaService } from '../common/prisma/prisma.service';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/configuration';

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

export interface IssuedSession {
  refreshToken: string;
  expiresAt: Date;
}

/** Contexto de la peticion, util para auditar sesiones. */
export interface SessionContext {
  userAgent?: string;
  ip?: string;
}

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  private readonly secret: Uint8Array;

  constructor(
    private readonly prisma: PrismaService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {
    this.secret = new TextEncoder().encode(this.config.jwt.secret);
  }

  // --- Access token (JWT firmado, sin estado) -------------------------------

  signAccessToken(payload: AccessTokenPayload): Promise<string> {
    const { accessTokenTtl } = this.config.jwt;
    return new SignJWT({ email: payload.email })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(payload.sub)
      .setIssuedAt()
      .setIssuer('frameworklab')
      .setExpirationTime(accessTokenTtl)
      .sign(this.secret);
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret, {
        issuer: 'frameworklab',
      });
      if (!payload.sub) return null;
      return { sub: payload.sub, email: String(payload.email ?? '') };
    } catch {
      return null;
    }
  }

  // --- Refresh token (opaco, con estado en base de datos) -------------------

  /** Se guarda el hash, nunca el token. SHA-256 basta: el token ya es aleatorio. */
  private digest(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private expiryDate(): Date {
    const days = this.config.jwt.refreshTokenTtlDays;
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }

  async issueSession(
    userId: string,
    context: SessionContext = {},
    familyId: string = randomUUID(),
  ): Promise<IssuedSession> {
    const refreshToken = randomBytes(48).toString('base64url');
    const expiresAt = this.expiryDate();

    await this.prisma.session.create({
      data: {
        userId,
        familyId,
        tokenHash: this.digest(refreshToken),
        expiresAt,
        userAgent: context.userAgent?.slice(0, 255),
        ip: context.ip?.slice(0, 64),
      },
    });

    return { refreshToken, expiresAt };
  }

  /**
   * Rota un refresh token. Devuelve null si el token no sirve.
   *
   * Si llega un token que ya fue rotado, se asume robo: se revoca la familia
   * completa para expulsar tanto al atacante como al usuario legitimo.
   */
  async rotate(
    refreshToken: string,
    context: SessionContext = {},
  ): Promise<{ userId: string; session: IssuedSession } | null> {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: this.digest(refreshToken) },
    });

    if (!session) return null;

    if (session.revokedAt) {
      this.logger.warn(
        `Reutilizacion de refresh token detectada (familia ${session.familyId}). Se revoca la familia.`,
      );
      await this.revokeFamily(session.familyId);
      return null;
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await this.prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() },
      });
      return null;
    }

    await this.prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    const next = await this.issueSession(session.userId, context, session.familyId);
    return { userId: session.userId, session: next };
  }

  async revokeByToken(refreshToken: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { tokenHash: this.digest(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}

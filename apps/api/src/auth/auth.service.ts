import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import type { User } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { MailService } from '../common/mail/mail.service';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/configuration';
import { PasswordService } from './password.service';
import { TokenService, type IssuedSession, type SessionContext } from './token.service';
import type { GoogleProfile } from './google.service';
import type {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

/** Forma del usuario que se expone al cliente. Nunca incluye el hash. */
export interface PublicUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  /** Permite al frontend saber si ofrecer "cambiar contrasena" o "anadir una". */
  hasPassword: boolean;
  createdAt: string;
}

export interface AuthResult {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly mail: MailService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  // --- Registro y acceso con contrasena --------------------------------------

  async register(dto: RegisterDto, context: SessionContext): Promise<AuthResult> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Ya existe una cuenta con ese correo.');
    }

    const passwordHash = await this.passwords.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name ?? null,
        passwordHash,
      },
    });

    return this.startSession(user, context);
  }

  async login(dto: LoginDto, context: SessionContext): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    if (!user?.passwordHash) {
      // Se calcula un hash igualmente para que el tiempo de respuesta no
      // revele si el correo esta registrado.
      await this.passwords.hash(dto.password);
      throw new UnauthorizedException('Correo o contrasena incorrectos.');
    }

    const valid = await this.passwords.verify(user.passwordHash, dto.password);
    if (!valid) {
      throw new UnauthorizedException('Correo o contrasena incorrectos.');
    }

    return this.startSession(user, context);
  }

  // --- Sesion ----------------------------------------------------------------

  async refresh(
    refreshToken: string | undefined,
    context: SessionContext,
  ): Promise<AuthResult> {
    if (!refreshToken) {
      throw new UnauthorizedException('No hay sesion activa.');
    }

    const rotated = await this.tokens.rotate(refreshToken, context);
    if (!rotated) {
      throw new UnauthorizedException('La sesion caduco. Vuelve a iniciar sesion.');
    }

    const user = await this.prisma.user.findUnique({ where: { id: rotated.userId } });
    if (!user) {
      throw new UnauthorizedException('La cuenta ya no existe.');
    }

    const accessToken = await this.tokens.signAccessToken({
      sub: user.id,
      email: user.email,
    });
    return this.buildResult(user, accessToken, rotated.session);
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (refreshToken) {
      await this.tokens.revokeByToken(refreshToken);
    }
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('La cuenta ya no existe.');
    }
    return this.toPublicUser(user);
  }

  // --- Recuperacion de contrasena --------------------------------------------

  /**
   * Responde siempre lo mismo, exista o no la cuenta: de lo contrario el
   * formulario se convierte en un enumerador de correos registrados.
   */
  async forgotPassword(dto: ForgotPasswordDto): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) return;

    // Invalida los enlaces anteriores: solo el ultimo solicitado sirve.
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const token = randomBytes(32).toString('base64url');

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashResetToken(token),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    });

    const webUrl = this.config.webUrl;
    const resetUrl = `${webUrl}/reset-password?token=${encodeURIComponent(token)}`;

    await this.mail.sendPasswordReset(user.email, resetUrl, user.name);
    this.logger.log(`Enlace de recuperacion emitido para ${user.email}`);
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: this.hashResetToken(dto.token) },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException(
        'El enlace de recuperacion no es valido o ya caduco. Solicita uno nuevo.',
      );
    }

    const passwordHash = await this.passwords.hash(dto.password);

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
    ]);

    // Cambiar la contrasena expulsa a quien pudiera tener una sesion abierta.
    await this.tokens.revokeAllForUser(record.userId);
    await this.mail.sendPasswordChanged(record.user.email, record.user.name);
  }

  // --- Acceso con Google -----------------------------------------------------

  /**
   * Tres casos: la identidad de Google ya esta vinculada, existe un usuario
   * con el mismo correo (se vincula), o es alguien nuevo (se crea).
   */
  async loginWithGoogle(
    profile: GoogleProfile,
    context: SessionContext,
  ): Promise<AuthResult> {
    const email = profile.email.toLowerCase();

    const account = await this.prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider: 'GOOGLE',
          providerAccountId: profile.sub,
        },
      },
      include: { user: true },
    });

    if (account) {
      return this.startSession(account.user, context);
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });

    if (existing) {
      // Vincular por correo solo es seguro si Google confirma que lo verifico.
      if (!profile.emailVerified) {
        throw new UnauthorizedException(
          'Google no ha verificado ese correo, por lo que no podemos vincularlo con tu cuenta.',
        );
      }

      const [user] = await this.prisma.$transaction([
        this.prisma.user.update({
          where: { id: existing.id },
          data: {
            emailVerified: existing.emailVerified ?? new Date(),
            name: existing.name ?? profile.name ?? null,
            avatarUrl: existing.avatarUrl ?? profile.picture ?? null,
          },
        }),
        this.prisma.account.create({
          data: {
            userId: existing.id,
            provider: 'GOOGLE',
            providerAccountId: profile.sub,
          },
        }),
      ]);

      return this.startSession(user, context);
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        name: profile.name ?? null,
        avatarUrl: profile.picture ?? null,
        emailVerified: profile.emailVerified ? new Date() : null,
        accounts: {
          create: { provider: 'GOOGLE', providerAccountId: profile.sub },
        },
      },
    });

    return this.startSession(user, context);
  }

  // --- Utilidades internas ---------------------------------------------------

  private hashResetToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async startSession(user: User, context: SessionContext): Promise<AuthResult> {
    const accessToken = await this.tokens.signAccessToken({
      sub: user.id,
      email: user.email,
    });
    const session = await this.tokens.issueSession(user.id, context);
    return this.buildResult(user, accessToken, session);
  }

  private buildResult(
    user: User,
    accessToken: string,
    session: IssuedSession,
  ): AuthResult {
    return {
      user: this.toPublicUser(user),
      accessToken,
      refreshToken: session.refreshToken,
      refreshExpiresAt: session.expiresAt,
    };
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      emailVerified: user.emailVerified !== null,
      hasPassword: user.passwordHash !== null,
      createdAt: user.createdAt.toISOString(),
    };
  }
}

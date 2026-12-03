import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/configuration';
import { AuthService, type AuthResult, type PublicUser } from './auth.service';
import { GoogleService } from './google.service';
import { TokenService, type SessionContext } from './token.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { AccessTokenPayload } from './token.service';
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import {
  OAUTH_STATE_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  clearOAuthStateCookie,
  setAuthCookies,
  setOAuthStateCookie,
} from './cookies';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly google: GoogleService,
    private readonly tokens: TokenService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  /** El frontend consulta esto para decidir si dibuja el boton de Google. */
  @Get('providers')
  providers(): { google: boolean } {
    return { google: this.google.enabled };
  }

  // --- Cuenta con contrasena --------------------------------------------------

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: PublicUser }> {
    const result = await this.auth.register(dto, this.contextOf(request));
    return this.respondWithSession(response, result);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: PublicUser }> {
    const result = await this.auth.login(dto, this.contextOf(request));
    return this.respondWithSession(response, result);
  }

  // --- Sesion -----------------------------------------------------------------

  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: PublicUser }> {
    try {
      const result = await this.auth.refresh(
        this.refreshTokenOf(request),
        this.contextOf(request),
      );
      return this.respondWithSession(response, result);
    } catch (error) {
      // Si el refresh falla, las cookies que quedan solo generan reintentos.
      clearAuthCookies(response, this.config);
      throw error;
    }
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.logout(this.refreshTokenOf(request));
    clearAuthCookies(response, this.config);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AccessTokenPayload): Promise<PublicUser> {
    return this.auth.me(user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('logout-all')
  async logoutAll(
    @CurrentUser() user: AccessTokenPayload,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.tokens.revokeAllForUser(user.sub);
    clearAuthCookies(response, this.config);
  }

  // --- Recuperacion de contrasena ---------------------------------------------

  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<{ message: string }> {
    await this.auth.forgotPassword(dto);
    return {
      message:
        'Si existe una cuenta con ese correo, te enviamos un enlace para restablecer la contrasena.',
    };
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<{ message: string }> {
    await this.auth.resetPassword(dto);
    return { message: 'Tu contrasena se actualizo. Ya puedes iniciar sesion.' };
  }

  // --- Google OAuth 2.0 --------------------------------------------------------

  @Get('google')
  startGoogle(@Res() response: Response): void {
    const state = randomBytes(16).toString('base64url');
    const nonce = randomBytes(16).toString('base64url');

    // state protege contra CSRF; nonce ata el id_token a esta peticion.
    setOAuthStateCookie(response, this.config, `${state}.${nonce}`);
    response.redirect(this.google.buildAuthorizationUrl(state, nonce));
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') error: string | undefined,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
    const config = this.config;
    const cookie = (request.cookies as Record<string, string> | undefined)?.[
      OAUTH_STATE_COOKIE
    ];
    clearOAuthStateCookie(response, config);

    const fail = (reason: string) =>
      response.redirect(`${config.webUrl}/login?error=${encodeURIComponent(reason)}`);

    if (error) return fail('google_cancelado');
    if (!code || !state || !cookie) return fail('google_estado_invalido');

    const [expectedState, nonce] = cookie.split('.');
    if (!expectedState || !nonce || expectedState !== state) {
      return fail('google_estado_invalido');
    }

    try {
      const profile = await this.google.exchangeCode(code, nonce);
      const result = await this.auth.loginWithGoogle(profile, this.contextOf(request));
      setAuthCookies(response, config, result);
      response.redirect(`${config.webUrl}/dashboard`);
    } catch {
      fail('google_fallo');
    }
  }

  // --- Utilidades --------------------------------------------------------------

  private respondWithSession(
    response: Response,
    result: AuthResult,
  ): { user: PublicUser } {
    setAuthCookies(response, this.config, result);
    return { user: result.user };
  }

  private refreshTokenOf(request: Request): string | undefined {
    return (request.cookies as Record<string, string> | undefined)?.[REFRESH_COOKIE];
  }

  private contextOf(request: Request): SessionContext {
    return {
      userAgent: request.headers['user-agent'],
      ip: request.ip,
    };
  }
}

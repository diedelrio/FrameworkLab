import type { CookieOptions, Response } from 'express';
import type { AppConfig } from '../config/configuration';

export const ACCESS_COOKIE = 'fl_at';
export const REFRESH_COOKIE = 'fl_rt';
export const OAUTH_STATE_COOKIE = 'fl_oauth';

/**
 * Los tokens viven en cookies httpOnly: el JavaScript del navegador nunca
 * los toca, lo que elimina la via clasica de robo por XSS.
 */
function base(config: AppConfig): CookieOptions {
  return {
    httpOnly: true,
    secure: config.cookies.secure,
    sameSite: 'lax',
    domain: config.cookies.domain,
    path: '/',
  };
}

export function setAuthCookies(
  res: Response,
  config: AppConfig,
  tokens: { accessToken: string; refreshToken: string; refreshExpiresAt: Date },
): void {
  res.cookie(ACCESS_COOKIE, tokens.accessToken, {
    ...base(config),
    // La caducidad real la impone la firma del JWT; la cookie vive un poco
    // mas para que el cliente pueda intentar el refresh.
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...base(config),
    expires: tokens.refreshExpiresAt,
  });
}

export function clearAuthCookies(res: Response, config: AppConfig): void {
  res.clearCookie(ACCESS_COOKIE, base(config));
  res.clearCookie(REFRESH_COOKIE, base(config));
}

export function setOAuthStateCookie(res: Response, config: AppConfig, state: string): void {
  res.cookie(OAUTH_STATE_COOKIE, state, { ...base(config), maxAge: 10 * 60 * 1000 });
}

export function clearOAuthStateCookie(res: Response, config: AppConfig): void {
  res.clearCookie(OAUTH_STATE_COOKIE, base(config));
}

/**
 * Lectura y validacion de la configuracion. Falla al arrancar (no en la
 * primera peticion) si falta algo imprescindible.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(
      `Falta la variable de entorno ${name}. Copia .env.example a .env y completala.`,
    );
  }
  return value.trim();
}

function optional(name: string, fallback = ''): string {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value.trim();
}

function number(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export interface AppConfig {
  nodeEnv: string;
  isProduction: boolean;
  port: number;
  corsOrigins: string[];
  webUrl: string;
  jwt: {
    secret: string;
    accessTokenTtl: string;
    refreshTokenTtlDays: number;
  };
  cookies: {
    domain: string | undefined;
    secure: boolean;
  };
  google: {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    /** El login social solo se ofrece si hay credenciales configuradas. */
    enabled: boolean;
  };
  mail: {
    host: string;
    port: number;
    secure: boolean;
    user?: string;
    password?: string;
    from: string;
  };
}

export function configuration(): AppConfig {
  const nodeEnv = optional('NODE_ENV', 'development');
  const isProduction = nodeEnv === 'production';

  const googleClientId = optional('GOOGLE_CLIENT_ID');
  const googleClientSecret = optional('GOOGLE_CLIENT_SECRET');

  const secret = required('JWT_SECRET');
  if (isProduction && secret.length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres en produccion.');
  }

  return {
    nodeEnv,
    isProduction,
    port: number('API_PORT', 4000),
    corsOrigins: optional('CORS_ORIGINS', 'http://localhost:3000')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    webUrl: optional('WEB_URL', 'http://localhost:3000').replace(/\/$/, ''),
    jwt: {
      secret,
      accessTokenTtl: optional('ACCESS_TOKEN_TTL', '15m'),
      refreshTokenTtlDays: number('REFRESH_TOKEN_TTL_DAYS', 30),
    },
    cookies: {
      domain: optional('COOKIE_DOMAIN') || undefined,
      secure: isProduction,
    },
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      redirectUri: optional(
        'GOOGLE_REDIRECT_URI',
        'http://localhost:4000/auth/google/callback',
      ),
      enabled: Boolean(googleClientId && googleClientSecret),
    },
    mail: {
      host: optional('SMTP_HOST', 'localhost'),
      port: number('SMTP_PORT', 1025),
      secure: optional('SMTP_SECURE', 'false') === 'true',
      user: optional('SMTP_USER') || undefined,
      password: optional('SMTP_PASSWORD') || undefined,
      from: optional('MAIL_FROM', 'FrameworkLab <no-reply@frameworklab.dev>'),
    },
  };
}

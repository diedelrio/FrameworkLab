import {
  BadRequestException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/configuration';

const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const JWKS_URI = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

export interface GoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
}

@Injectable()
export class GoogleService {
  private readonly jwks = createRemoteJWKSet(new URL(JWKS_URI));

  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  get enabled(): boolean {
    return this.config.google.enabled;
  }

  private assertEnabled(): void {
    if (!this.enabled) {
      throw new ServiceUnavailableException(
        'El inicio de sesion con Google no esta configurado en este servidor.',
      );
    }
  }

  buildAuthorizationUrl(state: string, nonce: string): string {
    this.assertEnabled();
    const google = this.config.google;
    const url = new URL(AUTH_ENDPOINT);
    url.searchParams.set('client_id', google.clientId);
    url.searchParams.set('redirect_uri', google.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('state', state);
    url.searchParams.set('nonce', nonce);
    // Fuerza la pantalla de seleccion de cuenta en lugar de reutilizar la sesion.
    url.searchParams.set('prompt', 'select_account');
    return url.toString();
  }

  /** Canjea el `code` por un id_token y lo verifica contra las claves de Google. */
  async exchangeCode(code: string, nonce: string): Promise<GoogleProfile> {
    this.assertEnabled();
    const google = this.config.google;

    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: google.clientId,
        client_secret: google.clientSecret,
        redirect_uri: google.redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!response.ok) {
      throw new BadRequestException('Google rechazo el codigo de autorizacion.');
    }

    const data = (await response.json()) as { id_token?: string };
    if (!data.id_token) {
      throw new BadRequestException('Google no devolvio un id_token.');
    }

    const { payload } = await jwtVerify(data.id_token, this.jwks, {
      issuer: ISSUERS,
      audience: google.clientId,
    });

    if (payload.nonce !== nonce) {
      throw new BadRequestException('El nonce de la respuesta de Google no coincide.');
    }

    const email = typeof payload.email === 'string' ? payload.email : '';
    if (!email) {
      throw new BadRequestException('La cuenta de Google no expone un correo.');
    }

    return {
      sub: String(payload.sub),
      email,
      emailVerified: payload.email_verified === true,
      name: typeof payload.name === 'string' ? payload.name : undefined,
      picture: typeof payload.picture === 'string' ? payload.picture : undefined,
    };
  }
}

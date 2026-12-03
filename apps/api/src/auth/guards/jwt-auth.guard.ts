import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ACCESS_COOKIE } from '../cookies';
import { TokenService, type AccessTokenPayload } from '../token.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokens: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AccessTokenPayload }>();

    const token = this.extract(request);
    if (!token) {
      throw new UnauthorizedException('No hay sesion activa.');
    }

    const payload = await this.tokens.verifyAccessToken(token);
    if (!payload) {
      throw new UnauthorizedException('La sesion caduco.');
    }

    request.user = payload;
    return true;
  }

  /** Cookie httpOnly para el navegador, Bearer para clientes nativos o servicios. */
  private extract(request: Request): string | undefined {
    const cookie = (request.cookies as Record<string, string> | undefined)?.[ACCESS_COOKIE];
    if (cookie) return cookie;

    const header = request.headers.authorization;
    if (header?.startsWith('Bearer ')) return header.slice(7);

    return undefined;
  }
}

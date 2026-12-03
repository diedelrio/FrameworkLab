import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

interface ErrorBody {
  statusCode: number;
  /** Siempre un texto listo para mostrar al usuario. */
  message: string;
  /** Detalle por campo cuando la validacion rechaza el cuerpo. */
  errors?: string[];
}

/**
 * Normaliza la respuesta de error para que el frontend siempre lea el mismo
 * contrato: un `message` mostrable y, opcionalmente, `errors` de validacion.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const body = this.toBody(exception);

    if (body.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.url} -> ${body.statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown): ErrorBody {
    if (!(exception instanceof HttpException)) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Algo salio mal. Intentalo de nuevo en un momento.',
      };
    }

    const statusCode = exception.getStatus();
    const payload = exception.getResponse();

    if (typeof payload === 'string') {
      return { statusCode, message: payload };
    }

    const raw = (payload as { message?: string | string[] }).message;

    if (Array.isArray(raw)) {
      return { statusCode, message: raw[0] ?? exception.message, errors: raw };
    }

    return { statusCode, message: raw ?? exception.message };
  }
}

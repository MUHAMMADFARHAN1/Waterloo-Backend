import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

/**
 * Catches every unhandled exception.
 *
 * - Always logs the full error + stack trace so developers can see it in the terminal.
 * - In development (NODE_ENV !== 'production'), includes the error message in the
 *   response body so you can diagnose problems without tailing server logs.
 * - In production, returns the same safe generic message NestJS uses by default,
 *   keeping internal details out of API responses.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? ((exception.getResponse() as { message?: string }).message ?? exception.message)
        : 'Internal server error';

    this.logger.error(
      `${request.method} ${request.url} → ${status}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    const isDev = process.env.NODE_ENV !== 'production';

    response.status(status).json({
      statusCode: status,
      message: isDev && !(exception instanceof HttpException) ? String(exception) : message,
      ...(isDev && exception instanceof Error && !(exception instanceof HttpException)
        ? { detail: exception.message }
        : {}),
    });
  }
}

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else {
        const maybeMessage = (res as { message?: unknown }).message;
        message =
          typeof maybeMessage === 'string' || Array.isArray(maybeMessage)
            ? maybeMessage
            : 'Request failed';
      }
    } else if (this.isMongooseDuplicateKey(exception)) {
      status = HttpStatus.CONFLICT;
      message = 'A resource with that value already exists';
    } else if (this.isMongooseValidation(exception)) {
      status = HttpStatus.BAD_REQUEST;
      message = (exception as Error).message;
    }

    this.logger.error(
      `${request.method} ${request.url} → ${status}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }

  private isMongooseDuplicateKey(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code: number }).code === 11000
    );
  }

  private isMongooseValidation(error: unknown): boolean {
    return (
      error instanceof Error && error.name === 'ValidationError'
    );
  }
}

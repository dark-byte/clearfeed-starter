import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

interface ErrorResponse {
  status: number;
  error: string;
  data: unknown;
}

@Injectable()
export class ExceptionInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      catchError((err: unknown) => {
        const response = this.buildErrorResponse(err);
        return throwError(() => new HttpException(response, response.status));
      }),
    );
  }

  private buildErrorResponse(err: unknown): ErrorResponse {
    if (err instanceof HttpException) {
      const status = err.getStatus();
      const exceptionBody = err.getResponse();

      if (this.isFormatted(exceptionBody)) {
        return exceptionBody;
      }

      if (typeof exceptionBody === 'string') {
        return {
          status,
          error: exceptionBody,
          data: null,
        };
      }

      if (typeof exceptionBody === 'object' && exceptionBody !== null) {
        const body = exceptionBody as {
          message?: string | string[];
          error?: string;
          [key: string]: unknown;
        };

        const errorMessage = this.resolveMessage(body.message, body.error);
        const data = { ...body };
        delete data.message;
        delete data.error;
        delete data.statusCode;

        return {
          status,
          error: errorMessage,
          data,
        };
      }
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      data: null,
    };
  }

  private isFormatted(body: unknown): body is ErrorResponse {
    return (
      typeof body === 'object' &&
      body !== null &&
      'status' in body &&
      'error' in body &&
      'data' in body
    );
  }

  private resolveMessage(
    message?: string | string[],
    fallback?: string,
  ): string {
    if (Array.isArray(message)) {
      return message.join(', ');
    }
    if (typeof message === 'string') {
      return message;
    }
    return fallback ?? 'Unexpected error';
  }
}

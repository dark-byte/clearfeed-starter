import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface StandardResponse<T> {
  status: number;
  message: string;
  data: T;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  StandardResponse<unknown>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<StandardResponse<unknown>> {
    const httpContext = context.switchToHttp();
    const response = httpContext.getResponse<{ statusCode: number }>();

    return next.handle().pipe(
      map((body: unknown) => {
        const status = response.statusCode;

        if (this.isPreformatted(body)) {
          return {
            status: body.status,
            message: body.message,
            data: body.data,
          };
        }

        if (this.hasMessageAndData(body)) {
          return {
            status,
            message: body.message,
            data: body.data,
          };
        }

        return {
          status,
          message: 'Success',
          data: body,
        };
      }),
    );
  }

  private isPreformatted(
    body: unknown,
  ): body is { status: number; message: string; data: unknown } {
    return (
      typeof body === 'object' &&
      body !== null &&
      'status' in body &&
      'message' in body &&
      'data' in body
    );
  }

  private hasMessageAndData(
    body: unknown,
  ): body is { message: string; data: unknown } {
    return (
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      'data' in body
    );
  }
}

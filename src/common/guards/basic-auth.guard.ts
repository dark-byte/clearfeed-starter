import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'crypto';

@Injectable()
export class BasicAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ headers: { authorization?: string } }>();
    const response = context
      .switchToHttp()
      .getResponse<{ setHeader: (name: string, value: string) => void }>();

    const authHeader = request.headers.authorization;
    const expectedUsername = process.env.BASIC_AUTH_USERNAME;
    const expectedPassword = process.env.BASIC_AUTH_PASSWORD;

    if (!expectedUsername || !expectedPassword) {
      throw new UnauthorizedException(
        'Missing BASIC_AUTH_USERNAME or BASIC_AUTH_PASSWORD in environment',
      );
    }

    if (!authHeader?.startsWith('Basic ')) {
      response.setHeader('WWW-Authenticate', 'Basic realm="API"');
      throw new UnauthorizedException(
        'Missing or invalid Authorization header',
      );
    }

    const token = authHeader.slice('Basic '.length).trim();
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const separatorIndex = decoded.indexOf(':');

    if (separatorIndex < 0) {
      response.setHeader('WWW-Authenticate', 'Basic realm="API"');
      throw new UnauthorizedException('Malformed Basic auth credentials');
    }

    const username = decoded.slice(0, separatorIndex);
    const password = decoded.slice(separatorIndex + 1);

    const match =
      Buffer.byteLength(username) === Buffer.byteLength(expectedUsername) &&
      Buffer.byteLength(password) === Buffer.byteLength(expectedPassword) &&
      timingSafeEqual(Buffer.from(username), Buffer.from(expectedUsername)) &&
      timingSafeEqual(Buffer.from(password), Buffer.from(expectedPassword));

    if (!match) {
      response.setHeader('WWW-Authenticate', 'Basic realm="API"');
      throw new UnauthorizedException('Invalid credentials');
    }

    return true;
  }
}

import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedUser } from '@vt-clinic/lib-auth';
import { loadConfig } from '@vt-clinic/lib-config';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers?.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid authorization token');
    }

    const token = authHeader.slice(7);
    try {
      const config = loadConfig();
      const payload = await this.jwtService.verifyAsync<AuthenticatedUser>(token, {
        secret: config.jwtAccessSecret,
      });
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Access token expired or invalid');
    }
  }
}

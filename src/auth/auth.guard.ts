import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { Request } from 'express'

/**
 * Token-to-user mapping for test/dev environment.
 * In production this would validate JWT tokens against DB.
 */
const TOKEN_USER_MAP: Record<string, { id: number; username: string; roles: string[] }> = {
  'admin-token': { id: 1, username: 'admin', roles: ['ROLE_ADMIN', 'ROLE_USER'] },
  'user-token': { id: 2, username: 'user', roles: ['ROLE_USER'] },
}

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>()
    const authorization = request.headers['authorization']

    if (!authorization) {
      throw new UnauthorizedException()
    }

    const [scheme, token] = authorization.split(' ')

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException()
    }

    const user = TOKEN_USER_MAP[token]

    if (!user) {
      throw new UnauthorizedException()
    }

    // Attach user to request for downstream use
    ;(request as Request & { user: typeof user }).user = user

    return true
  }
}

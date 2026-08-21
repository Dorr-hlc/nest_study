import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { AuthUser } from '../interfaces/auth-user.interface';

// 自定义参数装饰器让控制器可以写 @CurrentUser() user，
// 不必每次都手动从 request.user 读取并断言类型。
export const CurrentUser = createParamDecorator(
  /** 从请求上下文中读取 JWT 策略挂载的当前用户。 */
  (_data: unknown, context: ExecutionContext): AuthUser => {
    // ExecutionContext 可以代表 HTTP、RPC 等多种上下文；这里明确切换到 HTTP。
    const request = context.switchToHttp().getRequest<Request>();
    // JwtStrategy 成功验证后 Passport 会把 AuthUser 放到 request.user。
    return request.user as AuthUser;
  },
);

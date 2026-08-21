import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthUser } from './interfaces/auth-user.interface';

interface JwtPayload {
  // sub 是签发令牌时写入的用户 ID；email 用于在请求中识别用户。
  sub: number;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    // 策略创建时读取密钥，确保应用启动阶段就能发现错误配置。
    const secret = config.get<string>('JWT_SECRET');
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must contain at least 32 characters');
    }

    // Passport 会从 Authorization: Bearer <token> 头部提取 JWT。
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // false 表示过期令牌必须被拒绝，而不是继续进入 validate。
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  /** Passport 校验 JWT 后，把载荷转换为当前用户对象。 */
  validate(payload: JwtPayload): AuthUser {
    // 返回值会被 Passport 挂到 request.user，供 @CurrentUser() 使用。
    return { id: payload.sub, email: payload.email };
  }
}

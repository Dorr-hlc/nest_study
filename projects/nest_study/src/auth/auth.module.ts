import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { ScheduleModule } from '@nestjs/schedule';
// 认证模块把控制器、认证业务服务和 JWT 策略组合在一起。
@Module({
  imports: [
    // Passport 提供统一的认证抽象，JwtStrategy 会在 JwtAuthGuard 中被使用。
    PassportModule,
    // registerAsync 允许通过 ConfigService 动态读取密钥，而不是把密钥硬编码在源码里。
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // JWT_SECRET 必须来自环境变量；长度检查是最低限度的配置保护。
        const secret = config.get<string>('JWT_SECRET');
        if (!secret || secret.length < 32) {
          throw new Error('JWT_SECRET must contain at least 32 characters');
        }
        // access token 只存活 15 分钟，泄露后的影响窗口较短；
        // 到期后客户端应使用 refresh token 获取新的 access token。
        return { secret, signOptions: { expiresIn: '15m' } };
      },
    }),
    ScheduleModule.forRoot()
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  // 导出 JwtModule，允许其他模块在需要时注入 JwtService。
  exports: [JwtModule],
})
export class AuthModule { }

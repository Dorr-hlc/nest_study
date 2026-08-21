import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
// AuthGuard('jwt') 是 Nest Passport 提供的守卫工厂：
// 请求进入控制器前，它会调用 JwtStrategy 验证 Bearer token。
export class JwtAuthGuard extends AuthGuard('jwt') {}

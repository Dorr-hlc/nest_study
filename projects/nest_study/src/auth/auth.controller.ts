import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';

// @Controller('auth') 给这个类下的所有接口统一添加 /auth 路径前缀。
// 例如下面的 @Post('login') 最终会对应 POST /api/auth/login（/api 来自 main.ts）。
@Controller('auth')
export class AuthController {
  // 通过构造函数注入 AuthService，让控制器只负责 HTTP 参数接收，
  // 真正的注册、登录和令牌处理交给服务层，便于测试和复用。
  constructor(private readonly authService: AuthService) {}

  // @Throttle 用于限制请求频率，防止注册接口被脚本大量调用。
  // limit: 5 表示同一限流维度（默认通常按客户端 IP）最多 5 次请求，
  // ttl: 60_000 表示统计窗口为 60,000 毫秒，也就是 60 秒。
  // 超过限制时，ThrottlerGuard 会直接返回 429 Too Many Requests。
  /** 注册新用户并返回访问令牌和刷新令牌。 */
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('register')
  register(@Body() dto: RegisterDto) {
    // @Body() 会把 JSON 请求体转换为 RegisterDto，ValidationPipe 会先校验字段。
    // 例如：POST /api/auth/register，body 为 { email, name, password }。
    return this.authService.register(dto);
  }

  // 登录接口同样需要限流，因为密码验证是攻击者最容易暴力尝试的入口。
  /** 使用邮箱和密码登录。 */
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  // POST 默认成功状态码是 201 Created；登录只是创建令牌会话，
  // 所以用 @HttpCode(200) 明确返回常见的 200 OK。
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // 刷新令牌接口不会新建资源，使用 200 比 POST 的默认 201 更符合语义。
  /** 用刷新令牌换取一对新的令牌。 */
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    // 只把令牌字符串传给服务层，避免让控制器了解令牌哈希和数据库细节。
    return this.authService.refresh(dto.refreshToken);
  }

  // 注销操作也是幂等倾向的“状态变更”：令牌已经失效时仍返回成功，
  // 因此客户端可以安全地重复调用，而不会因为资源不存在收到 404。
  /** 注销刷新令牌，使其立即失效。 */
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto.refreshToken);
  }
}

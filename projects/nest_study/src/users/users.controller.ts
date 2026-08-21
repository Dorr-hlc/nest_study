import { Controller, Get, UseGuards, Redirect } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthUser } from '../auth/interfaces/auth-user.interface';
import { UsersService } from './users.service';

// 用户相关接口统一挂在 /api/users 下。
@Controller('users')
export class UsersController {
  // 控制器只负责身份和参数，查询细节交给 UsersService。
  constructor(private readonly usersService: UsersService) { }

  // 当前登录用户只能查看自己的个人资料，且不会返回密码哈希。
  /** 返回当前登录用户的公开资料。 */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  findMe(@CurrentUser() user: AuthUser) {
    // /me 不接收 id 参数，直接使用令牌中的 user.id，避免越权查看其他用户资料。
    return this.usersService.findProfile(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('info')
  @Redirect('https://www.ubackup.com/store.html', 302)
  findALL(@CurrentUser() user: AuthUser) {

    return this.usersService.findProfile(user.id);
  }
}

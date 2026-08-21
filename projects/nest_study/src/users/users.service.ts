import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  // 注入 Prisma 后，服务可以复用同一个数据库连接池。
  constructor(private readonly prisma: PrismaService) {}

  /** 按用户 ID 查询资料，并排除密码哈希等敏感字段。 */
  async findProfile(id: number) {
    // select 白名单只返回公开资料，明确排除 passwordHash 等敏感字段。
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, createdAt: true },
    });
    // 使用 Nest 异常会自动转换为 HTTP 404 响应。
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}

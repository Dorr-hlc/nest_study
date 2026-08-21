import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  /** 模块启动时连接数据库。 */
  async onModuleInit() {
    // Nest 初始化所有模块后调用此生命周期钩子，提前建立连接并尽早暴露配置错误。
    await this.$connect();
  }

  /** 模块销毁时断开数据库连接。 */
  async onModuleDestroy() {
    // 应用关闭时释放连接，避免 Node 进程因为数据库 socket 仍保持打开而无法退出。
    await this.$disconnect();
  }
}

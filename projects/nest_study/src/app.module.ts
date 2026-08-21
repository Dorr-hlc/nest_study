import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { PostsModule } from './posts/posts.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { TaskModule } from './task/task.module';
import { LoggerMiddleware } from './middleware/logger.middleware';
// @Module 是 Nest 的模块声明装饰器，用来描述依赖关系和哪些类属于当前功能边界。
@Module({
  imports: [
    // 读取 .env 等环境变量。isGlobal 让任意模块都能注入 ConfigService，
    // cache 减少重复读取环境变量的开销。
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    // 注册全局限流规则：默认每个客户端在 60 秒内最多访问 100 次。
    // 具体接口可以用 @Throttle 覆盖这个默认值，例如登录接口限制为 5 次/分钟。
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    PostsModule,
    TaskModule,
  ],
  // APP_GUARD 是 Nest 的特殊注入令牌；通过它注册的守卫会自动应用到所有控制器。
  // 因此无需在每个接口上重复写 @UseGuards(ThrottlerGuard)。
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})

export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes("*");
  }
}


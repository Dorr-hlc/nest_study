import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

/**
 * 应用启动入口：创建 Nest 容器，配置所有请求都会经过的安全和校验规则，最后监听端口。
 * 把这些配置集中放在 bootstrap 中，可以保证每个控制器都使用同一套行为。
 */
async function bootstrap() {
  // NestFactory 会根据 AppModule 构建依赖注入容器，并创建 Express HTTP 服务器。
  const app = await NestFactory.create(AppModule);

  // helmet 会添加常见的 HTTP 安全响应头（如防止 MIME 嗅探、点击劫持等）。
  // 它不能替代身份认证，但能降低一些常见的浏览器端攻击风险。
  app.use(helmet());

  // 所有控制器路由统一增加 /api，避免把接口和网站页面路径混在一起。
  // 例如 @Controller('auth') + @Post('login') 会变成 POST /api/auth/login。
  app.setGlobalPrefix('api');

  // ValidationPipe 会读取 DTO 上的 class-validator 装饰器并校验请求数据。
  // whitelist: 删除 DTO 中没有声明的字段；forbidNonWhitelisted: 发现额外字段时直接报错；
  // transform: 把查询参数等字符串转换成 DTO 声明的类型，例如 "2" -> 2。
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 收到 SIGTERM 等退出信号时，让 Nest 先执行 onModuleDestroy，
  // 这样 PrismaService 可以正常断开数据库连接。
  app.enableShutdownHooks();

  // 使用环境变量 PORT，未设置时使用 3000；?? 只在左侧为 null/undefined 时使用默认值。
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();

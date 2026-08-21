import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

// @Controller('app') 将该类声明为控制器，并为其中的路由添加 /app 前缀。
@Controller('app')
export class AppController {
  // Nest 会从依赖注入容器中取得 AppService 实例并传入构造函数。
  // private readonly 同时会把它声明为当前类中只读的私有成员。
  constructor(private readonly appService: AppService) {}

  // @Get() 将此方法映射为 GET /app 请求的处理函数。
  @Get()
  getHello(): string {
    // 控制器负责接收请求，具体业务逻辑交给服务处理。
    return this.appService.getHello();
  }
  // @Get('user') 对应 GET /api/app/user，用于演示同一个控制器可以声明多个路由。
  @Get('user')
  getUser() {
    // 这里直接返回固定字符串，仅作为最简单的控制器示例；真实项目通常调用 service。
    return 'All User';
  }
}

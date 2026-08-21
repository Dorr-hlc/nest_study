import { Injectable } from '@nestjs/common';

// @Injectable() 将 AppService 标记为可注入的提供者。
// 注册到模块的 providers 后，Nest 就能创建并注入它的实例。
@Injectable()
export class AppService {
  // 服务类用于封装可复用的业务逻辑。
  /** 返回用于健康检查的欢迎文本。 */
  getHello(): string {
    // 返回值会被 AppController 作为 HTTP 响应正文发送给客户端。
    return 'Hello World!';
  }
}

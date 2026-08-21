import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

// e2e（端到端）测试会启动完整的 Nest 应用，并通过 HTTP 请求验证接口。
describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  // 每个测试前根据真实的根模块创建并初始化应用实例。
  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    // supertest 向应用发送 GET 请求，并依次断言状态码和响应内容。
    return (
      request(app.getHttpServer())
        // 注意：生产应用设置了 /api 全局前缀时，测试请求也应改成对应的 /api/... 路径。
        .get('/')
        .expect(200)
        .expect('Hello World!')
    );
  });

  // 测试后关闭应用，释放服务器及相关资源。
  afterEach(async () => {
    await app.close();
  });
});

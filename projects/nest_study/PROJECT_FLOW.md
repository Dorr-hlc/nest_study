# 项目流程说明

本文档描述当前 NestJS 项目的模块关系、请求处理流程和主要业务流程。

## 一、项目整体结构

```mermaid
flowchart TD
    Client[客户端] --> Main[main.ts<br/>应用入口]

    Main --> Global[全局处理<br/>/api 前缀<br/>Helmet<br/>ValidationPipe<br/>限流]
    Global --> AppModule[AppModule]

    AppModule --> Config[ConfigModule<br/>环境变量]
    AppModule --> Throttler[ThrottlerModule<br/>全局限流]
    AppModule --> PrismaModule[PrismaModule]
    AppModule --> AuthModule[AuthModule]
    AppModule --> UsersModule[UsersModule]
    AppModule --> PostsModule[PostsModule]

    AuthModule --> AuthController[AuthController<br/>/api/auth]
    AuthController --> AuthService[AuthService]
    AuthService --> JwtService[JwtService]
    AuthService --> Prisma[PrismaService]

    UsersModule --> UsersController[UsersController<br/>/api/users]
    UsersController --> JwtGuard[JwtAuthGuard]
    UsersController --> UsersService[UsersService]
    UsersService --> Prisma

    PostsModule --> PostsController[PostsController<br/>/api/posts]
    PostsController --> JwtGuard
    PostsController --> PostsService[PostsService]
    PostsService --> Prisma

    PrismaModule --> Prisma
    Prisma --> Database[(数据库)]
```

## 二、应用启动流程

```mermaid
sequenceDiagram
    participant P as 进程
    participant M as main.ts
    participant N as NestFactory
    participant A as AppModule
    participant H as HTTP 服务

    P->>M: 执行 bootstrap()
    M->>N: create(AppModule)
    N->>A: 加载模块和依赖注入
    M->>M: 启用 Helmet
    M->>M: 设置全局前缀 /api
    M->>M: 启用 ValidationPipe
    M->>M: 启用关闭钩子
    M->>H: 监听 PORT 或 3000
```

## 三、用户注册和登录流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant AC as AuthController
    participant AS as AuthService
    participant DB as 数据库

    C->>AC: POST /api/auth/register 或 /login
    AC->>AC: DTO 参数校验
    AC->>AS: 调用注册或登录业务
    AS->>DB: 查询或创建用户
    AS->>AS: bcrypt 校验/生成密码哈希
    AS->>AS: 生成 accessToken
    AS->>AS: 生成 refreshToken 并保存哈希
    AS-->>C: 用户信息 + accessToken + refreshToken
```

相关接口：

| 方法 | 路径                   | 说明           | 是否需要登录 |
| ---- | ---------------------- | -------------- | ------------ |
| POST | `/api/auth/register` | 注册用户       | 否           |
| POST | `/api/auth/login`    | 登录并获取令牌 | 否           |
| POST | `/api/auth/refresh`  | 刷新令牌       | 否           |
| POST | `/api/auth/logout`   | 撤销刷新令牌   | 否           |

## 四、JWT 鉴权流程

```mermaid
flowchart LR
    Request[客户端请求] --> Header[Authorization: Bearer JWT]
    Header --> Guard[JwtAuthGuard]
    Guard --> Strategy[JwtStrategy]
    Strategy --> Verify{JWT 是否有效?}
    Verify -- 否 --> Unauthorized[返回 401]
    Verify -- 是 --> User[生成 request.user]
    User --> Controller[执行受保护的 Controller 方法]
    Controller --> CurrentUser[@CurrentUser() 获取用户]
```

需要登录的接口会在进入 Controller 方法前经过 `JwtAuthGuard`。验证成功后，JWT 中的 `sub` 和 `email` 会被转换成当前用户对象。

## 五、文章查询流程

```mermaid
flowchart TD
    List[GET /api/posts] --> Query[读取 page/pageSize/search]
    Query --> Validate[ValidationPipe 校验并转换参数]
    Validate --> Service[PostsService.findPublished]
    Service --> Where[只筛选 PUBLISHED 文章]
    Where --> Transaction[同时查询列表和总数]
    Transaction --> Result[返回 items/page/pageSize/total]

    Detail[GET /api/posts/:slug] --> Find[PostsService.findPublishedBySlug]
    Find --> Published{文章存在且已发布?}
    Published -- 否 --> NotFound[返回 404]
    Published -- 是 --> DetailResult[返回文章详情和作者信息]
```

## 六、文章写入和权限流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant PC as PostsController
    participant G as JwtAuthGuard
    participant PS as PostsService
    participant DB as 数据库

    C->>PC: POST/PATCH /api/posts
    PC->>G: 验证 JWT
    G-->>PC: 注入当前用户
    PC->>PS: 传入 user.id 和 DTO
    PS->>DB: 查询文章所有者
    DB-->>PS: 返回 authorId
    PS->>PS: 校验是否为文章作者
    alt 无权限
        PS-->>C: 403 Forbidden
    else 文章不存在
        PS-->>C: 404 Not Found
    else 权限通过
        PS->>DB: 创建或更新文章
        DB-->>PS: 返回结果
        PS-->>C: 返回文章数据
    end
```

文章相关接口：

| 方法   | 路径                         | 说明               | 是否需要登录 |
| ------ | ---------------------------- | ------------------ | ------------ |
| GET    | `/api/posts`               | 分页查询已发布文章 | 否           |
| GET    | `/api/posts/:slug`         | 查询已发布文章详情 | 否           |
| GET    | `/api/posts/mine`          | 查询当前用户的文章 | 是           |
| POST   | `/api/posts`               | 创建草稿文章       | 是           |
| PATCH  | `/api/posts/:id`           | 修改自己的文章     | 是           |
| POST   | `/api/posts/:id/publish`   | 发布自己的文章     | 是           |
| POST   | `/api/posts/:id/unpublish` | 取消发布自己的文章 | 是           |
| DELETE | `/api/posts/:id`           | 删除自己的文章     | 是           |

## 七、文章状态流转

```mermaid
stateDiagram-v2
    [*] --> DRAFT: 创建文章
    DRAFT --> PUBLISHED: publish
    PUBLISHED --> DRAFT: unpublish
    DRAFT --> [*]: remove
    PUBLISHED --> [*]: remove
```

## 八、代码分层职责

```text
Controller
  接收 HTTP 请求、读取参数、调用 Service、返回响应

Service
  编排业务规则、权限校验、生成 slug、调用 Prisma

PrismaService
  负责与数据库通信

Guard / Strategy
  负责校验 JWT，并把当前用户放入 request.user

DTO + ValidationPipe
  负责请求参数格式、类型和范围校验
```

## 九、当前项目注意事项

当前 `src/app.module.ts` 中仍有两个问题：

1. `CatsModule` 被重复导入。
2. `./cats/cats.module` 文件当前不存在。

因此项目构建会失败。这与单元测试文件删除无关；单元测试文件已删除，但 `test/app.e2e-spec.ts` 端到端测试仍然保留。

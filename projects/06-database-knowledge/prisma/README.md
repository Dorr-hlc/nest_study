# Prisma 基础知识

Prisma 是 Node.js/TypeScript 的数据访问工具。它通过 `schema.prisma` 描述数据模型，再生成类型安全的 Prisma Client。

```text
schema.prisma
     ↓ prisma generate
Prisma Client 与 TypeScript 类型
     ↓ 查询
MySQL
```

## 1. Schema 文件的组成

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model User {
  id    Int    @id @default(autoincrement())
  email String @unique
}
```

- `generator`：设置如何生成 Prisma Client。
- `datasource`：设置数据库类型和连接地址。
- `model`：描述数据库表。
- `enum`：定义一组固定值。

MySQL 连接通常放在 `.env` 中：

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/DATABASE"
```

不要把包含真实密码的 `.env` 提交到 Git。

## 2. Model 与字段

```prisma
model Post {
  id          Int       @id @default(autoincrement())
  title       String    @db.VarChar(200)
  excerpt     String?   @db.VarChar(500)
  content     String    @db.LongText
  publishedAt DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

字段语法：

```text
字段名  Prisma 类型  字段属性
```

常用规则：

- `String`：必填字符串。
- `String?`：允许为 `null`。
- `Post[]`：关系列表，不是普通数据库数组。
- `@id`：主键。
- `@unique`：唯一约束。
- `@default(...)`：默认值。
- `@updatedAt`：更新数据时自动更新时间。
- `@db.VarChar(200)`：指定 MySQL 原生字段类型。

## 3. `@` 与 `@@` 的区别

单个 `@` 作用于一个字段：

```prisma
id    Int    @id
email String @unique
```

两个 `@@` 作用于整个模型：

```prisma
@@index([authorId, createdAt])
@@unique([authorId, slug])
```

## 4. 枚举

```prisma
enum PostStatus {
  DRAFT
  PUBLISHED
}

model Post {
  id     Int        @id @default(autoincrement())
  status PostStatus @default(DRAFT)
}
```

TypeScript 中可以使用生成的枚举：

```ts
import { PostStatus } from '@prisma/client';

await prisma.post.findMany({
  where: { status: PostStatus.PUBLISHED },
});
```

修改 Schema 后必须重新执行 `prisma generate`，否则编辑器可能找不到新模型、字段或枚举。

## 5. 一对多关系

一个用户可以发布多篇文章，一篇文章只属于一个用户：

```prisma
model User {
  id    Int    @id @default(autoincrement())
  posts Post[]
}

model Post {
  id       Int  @id @default(autoincrement())
  authorId Int

  author User @relation(
    fields: [authorId],
    references: [id],
    onDelete: Cascade
  )
}
```

关键部分：

```prisma
authorId Int
```

这是 MySQL 表里真实保存的外键字段。

```prisma
author User
```

这是 Prisma 关系字段，方便应用代码读取关联的用户。

```prisma
fields: [authorId]
```

表示当前模型使用 `authorId` 作为外键。

```prisma
references: [id]
```

表示外键指向 `User.id`：

```text
Post.authorId → User.id
```

```prisma
onDelete: Cascade
```

表示删除用户时，数据库自动删除属于该用户的文章。

其他删除策略：

- `Restrict`：存在关联数据时禁止删除。
- `SetNull`：删除后把外键设为 `null`，外键字段必须允许为空。
- `NoAction`：不配置自动关联动作，由数据库处理。

## 6. 一对一关系

```prisma
model User {
  id      Int      @id @default(autoincrement())
  profile Profile?
}

model Profile {
  id     Int  @id @default(autoincrement())
  bio    String?
  userId Int  @unique
  user   User @relation(fields: [userId], references: [id])
}
```

`userId @unique` 保证一个用户最多只有一个 Profile，因此形成一对一关系。

## 7. 多对多关系

文章和标签是典型的多对多关系：

```prisma
model Post {
  id   Int   @id @default(autoincrement())
  tags Tag[]
}

model Tag {
  id    Int    @id @default(autoincrement())
  name  String @unique
  posts Post[]
}
```

Prisma 可以自动管理中间表。如果中间关系本身还有字段，例如添加时间、添加人，则应该显式定义中间 Model。

## 8. 索引

```prisma
@@index([authorId, createdAt])
```

它大致对应：

```sql
CREATE INDEX Post_authorId_createdAt_idx
ON Post(authorId, createdAt);
```

适合下面的查询：

```ts
await prisma.post.findMany({
  where: { authorId: 10 },
  orderBy: { createdAt: 'desc' },
});
```

联合索引顺序非常重要。`[authorId, createdAt]` 通常适合：

- 按 `authorId` 查询。
- 按 `authorId` 查询并按 `createdAt` 排序。

它通常不适合只按 `createdAt` 查询，这与 MySQL 的最左前缀原则有关。

博客公开列表：

```ts
await prisma.post.findMany({
  where: { status: PostStatus.PUBLISHED },
  orderBy: { publishedAt: 'desc' },
});
```

可以设计：

```prisma
@@index([status, publishedAt])
```

索引应从真实的 `where`、`orderBy` 和关联查询出发，不要给每个字段盲目添加索引。

## 9. `@@index`、`@unique` 与 `@@unique`

普通索引主要用于提高查询速度：

```prisma
@@index([authorId, createdAt])
```

单字段唯一约束禁止字段重复：

```prisma
email String @unique
```

联合唯一约束禁止字段组合重复：

```prisma
@@unique([authorId, slug])
```

它允许不同作者使用相同 slug，但不允许同一作者重复使用同一个 slug。

## 10. 常用 Prisma Client 查询

```ts
// 新增
await prisma.user.create({
  data: { name: '张三', email: 'zhangsan@example.com' },
});

// 查询全部
await prisma.user.findMany({
  orderBy: { createdAt: 'desc' },
});

// 唯一字段查询
await prisma.user.findUnique({
  where: { email: 'zhangsan@example.com' },
});

// 修改
await prisma.user.update({
  where: { id: 1 },
  data: { name: '张三丰' },
});

// 删除
await prisma.user.delete({
  where: { id: 1 },
});
```

查询关联数据：

```ts
await prisma.post.findMany({
  include: {
    author: true,
  },
});
```

生产接口更适合用 `select` 明确返回字段，避免返回密码哈希等敏感数据：

```ts
await prisma.user.findUnique({
  where: { id: 1 },
  select: {
    id: true,
    name: true,
    email: true,
  },
});
```

## 11. `db push`、`generate` 和 Migration

```powershell
pnpm exec prisma format
```

格式化 Schema。

```powershell
pnpm exec prisma validate
```

检查 Schema 语法和关系定义。

```powershell
pnpm exec prisma generate
```

生成 Prisma Client 和 TypeScript 类型，不会创建数据库表。

```powershell
pnpm exec prisma db push
```

直接把 Schema 同步到数据库，适合学习和快速原型，但不会生成迁移历史。

```powershell
pnpm exec prisma migrate dev --name add_posts
```

创建并执行开发迁移，适合需要保留结构变更历史的项目。

```powershell
pnpm exec prisma migrate deploy
```

在测试或生产环境执行已经创建好的迁移。生产环境不要使用 `migrate dev`。

已有数据库需要先读取现有结构时：

```powershell
pnpm exec prisma db pull
pnpm exec prisma generate
```

注意：`db pull` 会更新 `schema.prisma`，执行前应确认现有修改已经保存。

## 12. 设计 Model 的思考顺序

设计新 Model 时先回答业务问题，再写 Prisma 语法：

1. 需要保存哪些数据？
2. 哪些字段必填，哪些允许为空？
3. 哪些字段必须唯一？
4. 数据之间是一对一、一对多还是多对多？
5. 删除父数据时，子数据应该删除、保留还是禁止操作？
6. 接口会使用哪些 `where` 和 `orderBy`？
7. 哪些查询需要索引？

例如评论：

```prisma
model Comment {
  id        Int      @id @default(autoincrement())
  content   String   @db.Text
  authorId  Int
  postId    Int
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  author User @relation(fields: [authorId], references: [id], onDelete: Cascade)
  post   Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  @@index([postId, createdAt])
  @@index([authorId, createdAt])
}
```

关系来自“谁属于谁”，索引来自实际查询，字段约束来自业务规则。

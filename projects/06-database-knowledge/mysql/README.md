# MySQL 基础知识

MySQL 是关系型数据库管理系统。数据主要由数据库、表、字段和记录组成。

## 1. 基本概念

| 概念 | 说明 |
|---|---|
| Database | 数据库，用来组织一组相关的表 |
| Table | 表，例如 `User`、`Post` |
| Column | 字段，例如 `email`、`title` |
| Row | 一条实际数据 |
| Primary Key | 主键，唯一标识一条数据 |
| Foreign Key | 外键，表示不同表之间的关系 |
| Index | 索引，用额外空间提升查询速度 |
| Constraint | 约束，保证数据符合规则 |

## 2. 创建数据库

```sql
CREATE DATABASE nest_demo
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

`utf8mb4` 能完整保存中文、Emoji 等 Unicode 字符，通常应作为新项目的默认选择。

查看并选择数据库：

```sql
SHOW DATABASES;
USE nest_demo;
SHOW TABLES;
```

## 3. 常用字段类型

| MySQL 类型 | 用途 |
|---|---|
| `INT` | ID、数量 |
| `BIGINT` | 很大的整数 |
| `VARCHAR(n)` | 邮箱、标题等有长度限制的字符串 |
| `TEXT` / `LONGTEXT` | 正文等长文本 |
| `BOOLEAN` / `TINYINT` | 布尔状态 |
| `DATETIME` | 日期时间 |
| `DECIMAL(p, s)` | 金额等需要精确计算的小数 |
| `JSON` | JSON 数据 |

金额一般不要使用 `FLOAT`，因为浮点数可能产生精度误差。

## 4. 主键、唯一约束和外键

```sql
CREATE TABLE User (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  name VARCHAR(191) NULL
);
```

- `PRIMARY KEY`：唯一标识记录，不能重复或为空。
- `AUTO_INCREMENT`：让 MySQL 自动生成递增 ID。
- `NOT NULL`：字段必填。
- `UNIQUE`：不允许出现重复值。

文章表可以通过外键关联用户：

```sql
CREATE TABLE Post (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  authorId INT NOT NULL,
  CONSTRAINT Post_authorId_fkey
    FOREIGN KEY (authorId)
    REFERENCES User(id)
    ON DELETE CASCADE
);
```

关系为：

```text
Post.authorId → User.id
```

`ON DELETE CASCADE` 表示删除用户时自动删除他的文章。它很方便，但生产环境应根据业务谨慎选择，重要内容可能需要保留或软删除。

## 5. 基础增删改查

```sql
-- 新增
INSERT INTO User (name, email)
VALUES ('张三', 'zhangsan@example.com');

-- 查询
SELECT id, name, email
FROM User
WHERE email = 'zhangsan@example.com';

-- 修改
UPDATE User
SET name = '张三丰'
WHERE id = 1;

-- 删除
DELETE FROM User
WHERE id = 1;
```

执行 `UPDATE` 或 `DELETE` 前应先用相同的 `WHERE` 执行一次 `SELECT`，确认影响范围。

## 6. 索引

索引适合经常出现在 `WHERE`、`JOIN` 和 `ORDER BY` 中的字段。

```sql
CREATE INDEX Post_authorId_createdAt_idx
ON Post(authorId, createdAt);
```

这个联合索引适合：

```sql
SELECT *
FROM Post
WHERE authorId = 10
ORDER BY createdAt DESC;
```

联合索引顺序很重要。`(authorId, createdAt)` 通常能支持：

- 只按 `authorId` 查询。
- 按 `authorId` 查询，再按 `createdAt` 排序或筛选。

它通常不能高效支持只按 `createdAt` 查询，因为 MySQL 索引遵循最左前缀原则。

索引不是越多越好。索引会占用空间，并增加插入、修改和删除数据的成本。

可使用下面的命令查看查询计划：

```sql
EXPLAIN SELECT *
FROM Post
WHERE authorId = 10
ORDER BY createdAt DESC;
```

## 7. 事务

事务用于保证一组操作要么全部成功，要么全部失败。

```sql
START TRANSACTION;

UPDATE Account SET balance = balance - 100 WHERE id = 1;
UPDATE Account SET balance = balance + 100 WHERE id = 2;

COMMIT;
```

出现错误时回滚：

```sql
ROLLBACK;
```

事务的核心性质通常概括为 ACID：

- Atomicity：原子性。
- Consistency：一致性。
- Isolation：隔离性。
- Durability：持久性。

## 8. 与 Prisma 的对应关系

| Prisma | MySQL |
|---|---|
| `model User` | `User` 表 |
| `id Int @id` | 主键字段 |
| `@unique` | 唯一约束 |
| `@default(autoincrement())` | `AUTO_INCREMENT` |
| `String?` | 允许 `NULL` 的字符串字段 |
| `@relation(...)` | 外键关系 |
| `@@index(...)` | 普通或联合索引 |
| `prisma migrate` | 执行数据库结构迁移 |


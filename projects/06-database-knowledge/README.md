# 数据库知识点

本目录用于集中记录数据库与数据访问层知识。示例项目可以放在其他目录中，通用知识统一沉淀在这里。

## 当前内容

- [MySQL 基础](./mysql/README.md)：数据库、表、字段、约束、索引、事务与常用 SQL。
- [Prisma 基础](./prisma/README.md)：Schema、Model、关系、索引、迁移及 NestJS 集成。

需要注意：MySQL 是数据库管理系统，Prisma 是应用访问数据库的 ORM 工具。二者处于不同层次。

```text
NestJS 业务代码
       ↓
Prisma Client / ORM
       ↓
MySQL 数据库
```

## 推荐学习顺序

1. 理解数据库、表、行、列和主键。
2. 学习 MySQL 的增删改查、约束和事务。
3. 学习 Prisma Schema 与 Client。
4. 掌握一对一、一对多、多对多关系。
5. 根据实际查询设计索引。
6. 学习 Migration 和生产环境部署。
7. 再对比其他数据库的特点。

## 后续扩展

以后可以按相同结构增加：

```text
06-database-knowledge/
├── README.md
├── mysql/
├── prisma/
├── postgresql/
├── mongodb/
├── redis/
└── database-design/
```

建议每种数据库都记录：

- 适合解决什么问题
- 数据结构和常用类型
- 增删改查
- 索引
- 事务和并发
- 备份与恢复
- Node.js/NestJS 接入方式
- 与其他数据库的区别


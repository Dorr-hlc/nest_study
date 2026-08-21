# 第 1 周第 1 天笔记

## 今天学了什么

今天的目标不是写复杂代码，而是先确认 Node.js 项目最小闭环可以跑起来。

我完成了这些事情：

1. 确认本机 Node.js 可用
2. 创建了一个最小 Node 项目
3. 运行了第一个 `app.js`
4. 认识了 `package.json`
5. 看了几个 Node.js 运行时里的核心对象

---

## 什么是 Node.js

Node.js 不是一个前端框架，也不是一门新语言。

它本质上是：

- 一个 JavaScript 运行时
- 让 JavaScript 可以脱离浏览器运行
- 提供文件系统、路径、进程、网络等服务端能力

可以先把它理解成：

“浏览器会给 JavaScript 提供 DOM、BOM 等能力；Node.js 会给 JavaScript 提供文件、进程、网络等能力。”

---

## 第一个 Node 项目里最重要的文件

### `package.json`

它是 Node 项目的说明书，通常负责描述：

- 项目名称
- 版本号
- 启动入口
- npm scripts
- 依赖包信息

本项目里的几个脚本：

- `npm run start`：运行 `app.js`
- `npm run env`：运行环境变量示例
- `npm run module`：运行模块示例

---

## 今天看到的几个运行时概念

### `__filename`

当前文件的绝对路径。

### `__dirname`

当前文件所在目录的绝对路径。

### `process.cwd()`

当前命令执行时所在的工作目录。

注意：

- `__dirname` 是“文件所在目录”
- `process.cwd()` 是“命令在哪个目录下执行”

它们有时相同，但不是一个概念。

### `process.version`

当前 Node.js 版本。

### `process.platform`

当前操作系统平台。

---

## 浏览器 JavaScript 和 Node.js 的第一层区别

浏览器 JavaScript 常见能力：

- 操作 DOM
- 处理页面事件
- 操作 `window`
- 发起浏览器环境中的网络请求

Node.js 常见能力：

- 读写文件
- 获取进程信息
- 启动 HTTP 服务
- 操作路径
- 使用操作系统层面的环境变量

结论：

JavaScript 语言本身差别不大，但运行环境给它的能力完全不同。

---

## 今天的命令

```bash
node app.js
npm run start
npm run env
npm run module
```

---

## 明天要做什么

明天重点理解：

1. `package.json` 的字段含义
2. `scripts` 为什么重要
3. `npm run xxx` 背后做了什么

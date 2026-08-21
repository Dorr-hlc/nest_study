# 第 1 周第 2 天笔记

## 今天的重点

今天练习的是本地文件读写，目标是搞清楚 Node.js 怎么处理文本文件和 JSON 文件。

---

## 关键模块

Node.js 里最常用的文件系统模块是 `fs`。

常见用法：

- `fs.readFileSync`：同步读取文件
- `fs.writeFileSync`：同步写入文件
- `fs.existsSync`：判断文件是否存在

第 1 周先用同步 API，逻辑更直接。

---

## 文本文件怎么读写

文本文件本质上是一串字符串。

读取时通常指定编码：

```js
fs.readFileSync(filePath, "utf8");
```

写入时也通常指定编码：

```js
fs.writeFileSync(filePath, content, "utf8");
```

---

## JSON 文件怎么读写

JSON 文件本质上也是文本文件，只是内容必须是合法 JSON。

读取流程：

1. 读出字符串
2. `JSON.parse()` 转成对象

写入流程：

1. 准备对象
2. `JSON.stringify()` 转成字符串
3. 写回文件

---

## 今天的练习

我做了一个 `fs-demo.js`，它会：

- 检查 `notes.txt` 和 `data.json` 是否存在
- 不存在时自动创建
- 先写入文本文件
- 再写入 JSON 文件
- 最后重新读出来打印

---

## 要记住的点

- 路径最好用 `path.join(__dirname, ...)` 拼出来
- 读文件和写文件先理解同步版
- JSON 不是特殊存储格式，本质还是字符串
- 以后处理配置、缓存、日志、导出数据时都会碰到文件操作

---

## 下一个练习

下一步该把同步版本改成异步版本，了解 `fs.promises` 的写法。

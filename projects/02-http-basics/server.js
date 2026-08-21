// http 用于创建服务器，fs/promises 用于异步读写待办数据文件。
const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const PORT = 3000;
const DATA_FILE = path.join(__dirname, "data.json");

async function readBody(req) {
  // Node 的 IncomingMessage 是可读流，请求体不一定一次性到达。
  // 请求体可能分成多个数据块，先全部收集后再合并解析。
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  // Buffer.concat 合并所有分块，再按 UTF-8 解码；空请求体按空对象处理。
  const raw = Buffer.concat(chunks).toString("utf8");
  // JSON.parse 可能因格式错误抛异常；生产接口通常还会在这里做错误响应处理。
  return raw ? JSON.parse(raw) : {};
}

async function sendJson(res, statusCode, data) {
  // 设置 JSON 响应头，并把数据序列化后发送给客户端。
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  // null, 2 只影响可读性，不影响 JSON 数据本身。
  res.end(JSON.stringify(data, null, 2));
}

async function loadTodos() {
  // 从磁盘读取待办列表；文件不存在或内容无效时返回空数组。
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function saveTodos(todos) {
  // 将最新的待办列表格式化为 JSON 并保存到磁盘。
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2), "utf8");
}

// 每收到一个请求，就根据 HTTP 方法和路径分发到对应处理逻辑。
const server = http.createServer(async (req, res) => {
  // 回调声明为 async 后可以使用 await，但仍需保证每条分支最终结束响应。
  // req.url 通常是相对路径，URL 构造函数需要一个基准地址才能正确解析。
  const url = new URL(req.url, `http://${req.headers.host}`);

  console.log(`[${new Date().toISOString()}] ${req.method} ${url.pathname}`);

  // 健康检查接口：用于确认服务器是否正常运行。
  if (req.method === "GET" && url.pathname === "/health") {
    return sendJson(res, 200, { ok: true, message: "服务正常" });
  }

  // 获取全部待办事项。
  if (req.method === "GET" && url.pathname === "/todos") {
    const todos = await loadTodos();
    return sendJson(res, 200, { data: todos });
  }

  // 创建待办事项，要求请求体中包含非空的 title。
  if (req.method === "POST" && url.pathname === "/todos") {
    const body = await readBody(req);
    const title = String(body.title || "").trim();

    if (!title) {
      return sendJson(res, 400, { message: "title 不能为空" });
    }

    const todos = await loadTodos();
    // Date.now() 在这个练习中充当简单 ID；正式项目应使用数据库生成的主键。
    const todo = {
      id: Date.now(),
      title,
      done: false,
    };

    todos.push(todo);
    await saveTodos(todos);

    return sendJson(res, 201, { data: todo });
  }

  // 根据 URL 中的 id 更新待办事项的完成状态。
  if (req.method === "PATCH" && url.pathname.startsWith("/todos/")) {
    const id = Number(url.pathname.split("/")[2]);
    const body = await readBody(req);
    const todos = await loadTodos();
    const todo = todos.find((item) => item.id === id);

    if (!todo) {
      return sendJson(res, 404, { message: "未找到任务" });
    }

    // 只接受真正的布尔值，避免 "false" 这类字符串被误判为 true。
    if (typeof body.done === "boolean") {
      todo.done = body.done;
    }

    await saveTodos(todos);
    return sendJson(res, 200, { data: todo });
  }

  return sendJson(res, 404, { message: "路由不存在" });
});

server.listen(PORT, () => {
  console.log(`HTTP 服务已启动: http://localhost:${PORT}`);
});

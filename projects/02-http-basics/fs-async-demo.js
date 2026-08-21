// fs/promises 提供基于 Promise 的异步文件操作。
const fs = require("fs/promises");
const path = require("path");

const filePath = path.join(__dirname, "note.txt");

async function main() {
  // 先异步写入文件，再读取并打印文件内容；await 会等待操作完成，
  // 但不会阻塞整个 Node.js 线程去忙等，底层文件操作完成后才恢复函数执行。
  await fs.writeFile(filePath, `异步文件练习\n更新时间: ${new Date().toISOString()}\n`, "utf8");
  const content = await fs.readFile(filePath, "utf8");
  console.log(content);
}

// 捕获 main 中未处理的错误，并以失败状态结束进程。
main().catch((err) => {
  console.error("执行失败:", err);
  process.exit(1);
});

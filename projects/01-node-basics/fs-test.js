// 使用回调形式演示异步读取文件。
const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "demo.txt");

// readFile 完成后会调用回调函数，err 表示错误，data 表示文件内容。
fs.readFile(filePath, "utf8", (err, data) => {
  if (err) {
    console.error("读取文件失败:", err);
    return;
  }
  console.log("文件内容:", data);
});

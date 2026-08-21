// 引入 Node.js 内置的 path 模块，用于安全地拼接文件路径。
const path = require("path");

console.log("Hello Node.js");
console.log("当前文件名:", __filename);
console.log("当前目录:", __dirname);
console.log("当前执行目录:", process.cwd());
console.log("Node 版本:", process.version);
console.log("当前平台:", process.platform);
console.log("脚本绝对路径示例:", path.join(__dirname, "app.js"));

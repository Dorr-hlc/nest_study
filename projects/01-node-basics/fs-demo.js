// fs 模块提供文件读写功能；path 模块用于拼接跨平台路径。
const fs = require("fs");
const path = require("path");

const textFilePath = path.join(__dirname, "notes.txt");
const jsonFilePath = path.join(__dirname, "data.json");

function readTextFile() {
  // 同步读取文本文件，并把内容转换为 UTF-8 字符串。
  const text = fs.readFileSync(textFilePath, "utf8");
  console.log("文本文件内容:");
  console.log(text);
}

function writeTextFile() {
  // 组装要写入的多行文本内容。
  const content = [
    "Node.js 文件读写练习",
    `更新时间: ${new Date().toISOString()}`,
    "这一行是我写入的内容。",
  ].join("\n");

  fs.writeFileSync(textFilePath, content, "utf8");
  console.log("文本文件已写入:", textFilePath);
}

function readJsonFile() {
  // 先读取 JSON 原文，再用 JSON.parse 转成 JavaScript 对象。
  const raw = fs.readFileSync(jsonFilePath, "utf8");
  const data = JSON.parse(raw);
  console.log("JSON 文件内容:");
  console.log(data);
}

function writeJsonFile() {
  // 准备一个普通对象，稍后保存为 JSON 文件。
  const data = {
    title: "Node.js 学习练习",
    updatedAt: new Date().toISOString(),
    tags: ["nodejs", "fs", "json"],
  };

  fs.writeFileSync(jsonFilePath, JSON.stringify(data, null, 2), "utf8");
  console.log("JSON 文件已写入:", jsonFilePath);
}

if (!fs.existsSync(textFilePath)) {
  // 文件不存在时先创建初始文件，避免首次读取时报错。
  fs.writeFileSync(textFilePath, "这是初始文本文件。\n", "utf8");
}

if (!fs.existsSync(jsonFilePath)) {
  // 同样为 JSON 文件准备一个默认内容。
  fs.writeFileSync(
    jsonFilePath,
    JSON.stringify({ message: "这是初始 JSON 文件" }, null, 2),
    "utf8"
  );
}

console.log("先写入，再读取。");
writeTextFile();
writeJsonFile();
readTextFile();
readJsonFile();

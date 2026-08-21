// process.env 保存着当前进程可以读取的环境变量。
console.log("读取环境变量示例");
console.log("NODE_ENV =", process.env.NODE_ENV || "未设置");
console.log("USERNAME =", process.env.USERNAME || "未设置");

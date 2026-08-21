// 从 math.js 中解构引入 add 和 multiply 两个函数。
const { add, multiply } = require("./math");

console.log("CommonJS 模块演示");
console.log("2 + 3 =", add(2, 3));
console.log("4 * 5 =", multiply(4, 5));

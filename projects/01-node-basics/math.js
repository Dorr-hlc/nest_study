function add(a, b) {
  // 函数接收两个参数并返回它们的和；参数不会被修改。
  return a + b;
}

function multiply(a, b) {
  // 函数接收两个参数并返回乘积，用于演示模块导出和复用。
  return a * b;
}

// 通过 CommonJS 导出函数，其他文件可使用 require 引入它们。
module.exports = {
  add,
  multiply,
};

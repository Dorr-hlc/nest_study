// 这段代码用不同类型的任务演示事件循环的执行顺序。
console.log("1");

// 定时器回调会在后续事件循环阶段执行。
setTimeout(() => {
  console.log("2");
}, 0);

// Promise 回调属于微任务，通常会在当前同步代码结束后执行。
Promise.resolve().then(() => {
  console.log("3");
});

// nextTick 回调会在当前操作完成后优先于普通 Promise 微任务执行。
process.nextTick(() => {
  console.log("4");
});

console.log("5");

// 因此在常见的 Node.js 执行环境中输出顺序是 1、5、4、3、2：
// 同步代码先完成，nextTick 再执行，Promise 微任务随后执行，最后才轮到定时器阶段。

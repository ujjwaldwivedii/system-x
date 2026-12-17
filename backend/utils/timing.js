const { performance } = require("perf_hooks");
const metrics = require("./metrics");


function timed(label, fn) {
  return (...args) => {
    const start = performance.now();
    try {
      return fn(...args);
    } finally {
      metrics.record(label, performance.now() - start);
    }
  };
}

module.exports = { timed };
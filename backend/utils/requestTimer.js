const { performance } = require("perf_hooks");
const metrics = require("../utils/metrics");
function requestTimer(req, res, next) {
  const start = performance.now();

  res.on("finish", () => {
    const ms = performance.now() - start;
    const label =
      res.statusCode === 404
        ? `http ${req.method} (not found)`
        : `http ${req.method} ${req.originalUrl.split("?")[0]}`;
    metrics.record(label, ms);

    if (process.env.NODE_ENV !== "test" && process.env.LOG_REQUESTS !== "false") {
      console.log(`[timing] ${req.method} ${req.originalUrl} -> ${res.statusCode} in ${ms.toFixed(2)} ms`);
    }
  });

  next();
}

module.exports = { requestTimer };
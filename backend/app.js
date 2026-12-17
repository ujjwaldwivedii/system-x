const express = require("express");
const { corsMiddleware } = require("./config/cors");
const { requestTimer } = require("./middleware/requestTimer");
const { securityHeaders } = require("./middleware/security");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const inventoryRoutes = require("./routes/inventoryRoutes");
const catalogRoutes = require("./routes/catalogRoutes");
const catalogModel = require("./models/catalogModel");
const metrics = require("./utils/metrics");
const cache = require("./cache");

const app = express();

app.disable("x-powered-by");
app.use(requestTimer); 
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: catalogModel.ping() ? "up" : "down", uptimeSeconds: Math.round(process.uptime()) });
});

app.get("/api/metrics", (req, res) => {
  res.json({ timings: metrics.snapshot(), cache: cache.stats() });
});

app.use("/api/inventory", inventoryRoutes);
app.use("/api", catalogRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
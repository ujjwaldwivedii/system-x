const inventoryModel = require("../models/inventoryModel");
const cache = require("../cache");

async function getSummary(req, res) {
  const { value, hit } = await cache.getOrSet(cache.key("inventory", "summary"), () =>
    inventoryModel.summary()
  );
  res.set("X-Cache", hit ? "HIT" : "MISS");
  res.json(value);
}

async function getInventory(req, res) {
  const filters = req.filters;
  const { value, hit } = await cache.getOrSet(
    cache.key("inventory", `list:${JSON.stringify(filters)}`),
    () => inventoryModel.list(filters)
  );
  res.set("X-Cache", hit ? "HIT" : "MISS");
  res.json(value);
}

module.exports = { getSummary, getInventory };
const catalogModel = require("../models/catalogModel");
const cache = require("../cache");

const CATALOG_TTL_SECONDS = 300; 

async function respond(res, name, loader) {
  const { value, hit } = await cache.getOrSet(cache.key("catalog", name), loader, CATALOG_TTL_SECONDS);
  res.set("X-Cache", hit ? "HIT" : "MISS");
  res.json(value);
}

const getBranches = (req, res) => respond(res, "branches", () => catalogModel.branches());
const getProducts = (req, res) => respond(res, "products", () => catalogModel.products());

module.exports = { getBranches, getProducts };
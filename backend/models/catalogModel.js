const db = require("../db/connection");
const { timed } = require("../utils/timing");

const branchesStmt = db.prepare(
  `SELECT b.branch_code AS code, b.name, z.zone_code AS zone
   FROM branches AS b
   INNER JOIN zones AS z ON z.zone_id = b.zone_id
   WHERE b.is_active = 1
   ORDER BY b.branch_code`
);
const productsStmt = db.prepare(
  "SELECT sku, name, category, unit_cost AS unitCost FROM products ORDER BY sku"
);
const pingStmt = db.prepare("SELECT 1 AS ok");

module.exports = {
  branches: timed("db catalog.branches", () => branchesStmt.all()),
  products: timed("db catalog.products", () => productsStmt.all()),
  ping: () => pingStmt.get().ok === 1,
};
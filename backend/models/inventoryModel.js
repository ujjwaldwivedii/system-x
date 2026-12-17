const db = require("../db/connection");
const { timed } = require("../utils/timing");
const listStmt = db.prepare(
  `SELECT z.zone_code AS zone, b.branch_code AS branch, p.sku, p.name, p.category,
          i.quantity, i.reorder_level AS reorderLevel,
          (i.quantity < i.reorder_level) AS lowStock, i.updated_at AS updatedAt
   FROM inventory AS i
   INNER JOIN branches AS b ON b.branch_id = i.branch_id
   INNER JOIN zones    AS z ON z.zone_id   = b.zone_id
   INNER JOIN products AS p ON p.product_id = i.product_id
   WHERE (? IS NULL OR b.branch_code = ?)
     AND (? IS NULL OR z.zone_code = ?)
     AND (? = 0 OR i.quantity < i.reorder_level)
   ORDER BY z.zone_code, b.branch_code, p.sku`
);

const summaryStmt = db.prepare(
  `SELECT z.zone_code AS zone, z.name,
          COUNT(DISTINCT b.branch_id)          AS branches,
          SUM(i.quantity)                      AS units,
          SUM(i.quantity * p.unit_cost)        AS stockValue,
          SUM(i.quantity < i.reorder_level)    AS lowStockItems
   FROM zones AS z
   INNER JOIN branches  AS b ON b.zone_id = z.zone_id
   INNER JOIN inventory AS i ON i.branch_id = b.branch_id
   INNER JOIN products  AS p ON p.product_id = i.product_id
   WHERE b.is_active = 1
   GROUP BY z.zone_id, z.zone_code, z.name
   ORDER BY z.zone_code`
);

function list({ branch, zone, lowStock }) {
  return listStmt
    .all(branch, branch, zone, zone, lowStock ? 1 : 0)
    .map((row) => ({ ...row, lowStock: row.lowStock === 1 }));
}

function summary() {
  return summaryStmt.all();
}

module.exports = {
  list: timed("db inventory.list", list),
  summary: timed("db inventory.summary", summary),
};
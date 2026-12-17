const crypto = require("crypto");
const db = require("../db/connection");
const { timed } = require("../utils/timing");

const findBatch = db.prepare("SELECT result_json FROM ingestion_batches WHERE batch_id = ?");
const insertBatch = db.prepare(
  "INSERT INTO ingestion_batches (batch_id, update_count, status, result_json) VALUES (?, ?, 'applied', ?)"
);
const findStock = db.prepare(
  `SELECT i.branch_id AS branchId, i.product_id AS productId, i.quantity
   FROM inventory AS i
   INNER JOIN branches AS b ON b.branch_id = i.branch_id
   INNER JOIN products AS p ON p.product_id = i.product_id
   WHERE b.branch_code = ? AND p.sku = ? AND b.is_active = 1`
);
const updateStock = db.prepare(
  "UPDATE inventory SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE branch_id = ? AND product_id = ?"
);
const insertMovement = db.prepare(
  `INSERT INTO stock_movements (batch_id, branch_id, product_id, delta, reason, quantity_after)
   VALUES (?, ?, ?, ?, ?, ?)`
);

class BatchError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}


const applyInTransaction = db.transaction((batchId, updates) => {
  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(updates.map((u) => [u.branch, u.sku, u.delta, u.reason])))
    .digest("hex");

  
  const existing = findBatch.get(batchId);
  if (existing) {
    const saved = JSON.parse(existing.result_json);
    if (saved.hash !== hash) throw new BatchError(409, "batchId was already used for different updates");
    return { batchId, applied: saved.applied, replayed: true };
  }

  insertBatch.run(batchId, updates.length, JSON.stringify({ hash, applied: updates.length }));

  updates.forEach((u, i) => {
    const row = findStock.get(u.branch, u.sku);
    if (!row) throw new BatchError(422, `updates[${i}]: unknown branch or product`);

    const after = row.quantity + u.delta;
    if (after < 0) throw new BatchError(422, `updates[${i}]: not enough stock (has ${row.quantity})`);

    updateStock.run(after, row.branchId, row.productId);
    insertMovement.run(batchId, row.branchId, row.productId, u.delta, u.reason, after);
  });

  return { batchId, applied: updates.length, replayed: false };
});


const apply = (batchId, updates) => applyInTransaction.immediate(batchId, updates);

module.exports = { apply: timed("db batch.apply", apply), BatchError };
const BATCH_ID = /^[A-Za-z0-9_-]{8,64}$/;
const BRANCH_CODE = /^[A-Z]{3}-\d{2}$/;
const SKU = /^SKU-\d{4}$/;
const REASONS = ["delivery", "sale", "adjustment", "transfer", "damage"];
const MAX_UPDATES = 500;

function validateBatch(req, res, next) {
  const { batchId, updates } = req.body || {};
  const errors = [];

  if (typeof batchId !== "string" || !BATCH_ID.test(batchId)) {
    errors.push("batchId must be 8-64 letters, digits, - or _");
  }
  if (!Array.isArray(updates) || updates.length === 0 || updates.length > MAX_UPDATES) {
    errors.push(`updates must be a list of 1 to ${MAX_UPDATES} items`);
  } else {
    updates.forEach((u, i) => {
      const at = `updates[${i}]`;
      if (!BRANCH_CODE.test(u?.branch)) errors.push(`${at}.branch is invalid`);
      if (!SKU.test(u?.sku)) errors.push(`${at}.sku is invalid`);
      if (!Number.isInteger(u?.delta) || u.delta === 0 || Math.abs(u.delta) > 10000) {
        errors.push(`${at}.delta must be a whole number from -10000 to 10000, not 0`);
      }
      if (!REASONS.includes(u?.reason)) errors.push(`${at}.reason must be one of: ${REASONS.join(", ")}`);
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Bad Request", details: errors.slice(0, 20) });
  }
  next();
}

module.exports = { validateBatch };
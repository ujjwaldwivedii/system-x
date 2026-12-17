const batchModel = require("../models/batchModel");
const cache = require("../cache");
function postBatch(req, res) {
  const { batchId, updates } = req.body;
  try {
    const result = batchModel.apply(batchId, updates);
    if (!result.replayed) cache.invalidateGroup("inventory");
    res.status(result.replayed ? 200 : 201).json(result);
  } catch (error) {
    if (!(error instanceof batchModel.BatchError)) throw error;
    res.status(error.status).json({ error: "Batch rejected", details: [error.message] });
  }
}
module.exports = { postBatch };
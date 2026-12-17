const express = require("express");
const { getSummary, getInventory } = require("../controllers/inventoryController");
const { postBatch } = require("../controllers/batchController");
const { validateInventoryQuery } = require("../middleware/validateInventoryQuery");
const { validateBatch } = require("../middleware/validateBatch");

const router = express.Router();

router.get("/summary", getSummary);
router.get("/", validateInventoryQuery, getInventory);
router.post("/batch", validateBatch, postBatch);

module.exports = router;
const express = require("express");
const { getSummary, getInventory } = require("../controllers/inventoryController");
const { validateInventoryQuery } = require("../middleware/validateInventoryQuery");

const router = express.Router();

router.get("/summary", getSummary);
router.get("/", validateInventoryQuery, getInventory);

module.exports = router;
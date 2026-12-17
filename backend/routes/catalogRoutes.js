const express = require("express");
const { getBranches, getProducts } = require("../controllers/catalogController");

const router = express.Router();

router.get("/branches", getBranches);
router.get("/products", getProducts);

module.exports = router;
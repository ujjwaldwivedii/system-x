process.env.DB_PATH = ":memory:";
const fs = require("fs");
const path = require("path");
const db = require("../db/connection");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", "db", file), "utf8");
db.exec(read("schema.sql"));
db.exec(read("seed.sql"));

const stockOf = (branchId, productId) =>
  db.prepare("SELECT quantity FROM inventory WHERE branch_id = ? AND product_id = ?")
    .get(branchId, productId).quantity;

module.exports = { db, stockOf };
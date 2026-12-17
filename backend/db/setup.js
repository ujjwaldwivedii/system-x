const fs = require("fs");
const path = require("path");
const db = require("./connection");

db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
db.exec(fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8"));


const counts = {
  zones: db.prepare("SELECT COUNT(*) AS n FROM zones"),
  branches: db.prepare("SELECT COUNT(*) AS n FROM branches"),
  products: db.prepare("SELECT COUNT(*) AS n FROM products"),
  inventory: db.prepare("SELECT COUNT(*) AS n FROM inventory"),
  stock_movements: db.prepare("SELECT COUNT(*) AS n FROM stock_movements"),
};

console.log("System X database ready:");
for (const [table, stmt] of Object.entries(counts)) {
  console.log("  " + table.padEnd(16) + ":", stmt.get().n);
}

db.close();
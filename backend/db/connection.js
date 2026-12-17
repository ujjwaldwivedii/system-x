const path = require("path");
const Database = require("better-sqlite3");

const db = new Database(process.env.DB_PATH || path.join(__dirname, "systemx.db"));

db.pragma("journal_mode = WAL");   
db.pragma("busy_timeout = 5000"); 
db.pragma("foreign_keys = ON");

module.exports = db;
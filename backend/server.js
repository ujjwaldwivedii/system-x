const app = require("./app");
const db = require("./db/connection");

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`System X API listening on port ${PORT}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
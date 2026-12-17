function notFound(req, res) {
  res.status(404).json({ error: "Route not found" });
}

function errorHandler(err, req, res, next) {
  if (err.type === "cors.denied") {
    return res.status(403).json({ error: "Forbidden", details: ["Origin not allowed"] });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Bad Request", details: ["Malformed JSON"] });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Payload Too Large" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
}

module.exports = { notFound, errorHandler };
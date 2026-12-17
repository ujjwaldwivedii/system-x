const BRANCH_CODE = /^[A-Z]{3}-\d{2}$/;
const ZONE_CODE = /^ZN-[A-Z]{2,10}$/;
const ALLOWED = new Set(["branch", "zone", "lowStock"]);

function validateInventoryQuery(req, res, next) {
  const errors = [];
  const query = req.query;

  for (const name of Object.keys(query)) {
    if (!ALLOWED.has(name)) errors.push(`unknown parameter: ${name}`);
    else if (typeof query[name] !== "string") errors.push(`${name} must be given once`);
  }

  if (query.branch !== undefined && !BRANCH_CODE.test(query.branch)) {
    errors.push("branch must look like NRT-01");
  }
  if (query.zone !== undefined && !ZONE_CODE.test(query.zone)) {
    errors.push("zone must look like ZN-NORTH");
  }
  if (query.lowStock !== undefined && !["true", "false"].includes(query.lowStock)) {
    errors.push("lowStock must be true or false");
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: "Bad Request", details: errors });
  }

  req.filters = {
    branch: query.branch ?? null,
    zone: query.zone ?? null,
    lowStock: query.lowStock === "true",
  };
  next();
}

module.exports = { validateInventoryQuery };
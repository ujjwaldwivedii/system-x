const { stockOf } = require("./setupDb");
const request = require("supertest");
const app = require("../app");

const line = { branch: "NRT-01", sku: "SKU-1001", delta: 5, reason: "delivery" };
const post = (batchId, updates) =>
  request(app).post("/api/inventory/batch").send({ batchId, updates });

test("health, branches and products respond", async () => {
  expect((await request(app).get("/api/health")).body.database).toBe("up");
  expect((await request(app).get("/api/branches")).body).toHaveLength(6);
  expect((await request(app).get("/api/products")).body).toHaveLength(10);
  expect((await request(app).get("/api/metrics")).body).toHaveProperty("cache");
});

test("filters work", async () => {
  const res = await request(app).get("/api/inventory?branch=NRT-01&lowStock=true");
  expect(res.status).toBe(200);
  expect(res.body.every((r) => r.branch === "NRT-01" && r.lowStock)).toBe(true);
});

test("a saved batch changes stock and clears the cache", async () => {
  await request(app).get("/api/inventory/summary");
  expect((await request(app).get("/api/inventory/summary")).headers["x-cache"]).toBe("HIT");

  const before = stockOf(1, 1);
  expect((await post("batch-save-1", [line])).status).toBe(201);
  expect(stockOf(1, 1)).toBe(before + 5);
  expect((await request(app).get("/api/inventory/summary")).headers["x-cache"]).toBe("MISS");
});

test("a repeated batch is not applied twice", async () => {
  await post("batch-twice", [line]);
  const after = stockOf(1, 1);
  const again = await post("batch-twice", [line]);
  expect(again.body.replayed).toBe(true);
  expect(stockOf(1, 1)).toBe(after);
  expect((await post("batch-twice", [{ ...line, delta: 9 }])).status).toBe(409);
});

test.each([
  ["too little stock", { ...line, delta: -9999, reason: "sale" }],
  ["unknown product", { ...line, sku: "SKU-9999" }],
])("%s rejects the whole batch", async (name, badLine) => {
  const before = stockOf(1, 1);
  const res = await post(`batch-bad-${badLine.sku}`, [line, badLine]);
  expect(res.status).toBe(422);
  expect(stockOf(1, 1)).toBe(before);
});

test("bad input, strangers and unknown routes are refused", async () => {
  const injection = await request(app).get("/api/inventory?branch=" + encodeURIComponent("' OR '1'='1"));
  expect(injection.status).toBe(400);
  expect((await request(app).get("/api/inventory?color=red")).status).toBe(400);
  expect((await request(app).get("/api/branches").set("Origin", "https://evil.example")).status).toBe(403);
  expect((await request(app).get("/nothing")).status).toBe(404);
  const broken = await request(app).post("/api/inventory/batch")
    .set("Content-Type", "application/json").send("{oops");
  expect(broken.status).toBe(400);
});
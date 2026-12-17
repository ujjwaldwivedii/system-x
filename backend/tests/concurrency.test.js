const { stockOf } = require("./setupDb");
const request = require("supertest");
const app = require("../app");

let server;
beforeAll((done) => { server = app.listen(0, done); });
afterAll((done) => { server.close(done); });

test("30 users selling at once never oversell", async () => {
  const start = stockOf(1, 1);
  const responses = await Promise.all(
    Array.from({ length: 30 }, (_, i) =>
      request(server).post("/api/inventory/batch").send({
        batchId: `rush-hour-${i}`,
        updates: [{ branch: "NRT-01", sku: "SKU-1001", delta: -10, reason: "sale" }],
      })
    )
  );

  const sold = responses.filter((r) => r.status === 201).length;
  const refused = responses.filter((r) => r.status === 422).length;
  expect(sold).toBe(Math.floor(start / 10));
  expect(sold + refused).toBe(30);
  expect(stockOf(1, 1)).toBe(start - sold * 10);
});
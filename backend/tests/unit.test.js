const MemoryStore = require("../cache/memoryStore");
const { validateBatch } = require("../middleware/validateBatch");

function check(body) {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const next = jest.fn();
  validateBatch({ body }, res, next);
  return { res, next };
}

const line = { branch: "NRT-01", sku: "SKU-1001", delta: 5, reason: "delivery" };

test("cache returns a value until it expires", async () => {
  let now = 0;
  const store = new MemoryStore(() => now);
  await store.set("a", "1", 10);
  expect(await store.get("a")).toBe("1");
  now = 10000;
  expect(await store.get("a")).toBeNull();
});

test("cache stays within its size limit", async () => {
  const store = new MemoryStore(Date.now, 2);
  for (const key of ["a", "b", "c"]) await store.set(key, key, 60);
  expect(store.size()).toBe(2);
  expect(await store.get("a")).toBeNull();
});

test("a valid batch is accepted", () => {
  const { next } = check({ batchId: "batch-0001", updates: [line] });
  expect(next).toHaveBeenCalled();
});

test.each([
  ["no body", undefined],
  ["short id", { batchId: "x", updates: [line] }],
  ["empty list", { batchId: "batch-0001", updates: [] }],
  ["too many lines", { batchId: "batch-0001", updates: Array(501).fill(line) }],
  ["zero change", { batchId: "batch-0001", updates: [{ ...line, delta: 0 }] }],
  ["decimal change", { batchId: "batch-0001", updates: [{ ...line, delta: 1.5 }] }],
  ["bad reason", { batchId: "batch-0001", updates: [{ ...line, reason: "gift" }] }],
  ["injection text", { batchId: "batch-0001", updates: [{ ...line, sku: "' OR 1=1 --" }] }],
])("rejects %s", (name, body) => {
  const { res, next } = check(body);
  expect(res.status).toHaveBeenCalledWith(400);
  expect(next).not.toHaveBeenCalled();
});
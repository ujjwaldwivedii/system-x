const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PORT = 3100;
const BASE = `http://localhost:${PORT}/api`;
const USERS = 50;

async function run(label, total, send) {
  const times = [];
  let failed = 0;
  let next = 0;

  async function user() {
    while (next < total) {
      const i = next++;
      const start = performance.now();
      try {
        const res = await send(i);
        await res.arrayBuffer();
        if (!res.ok) failed++;
      } catch {
        failed++;
      }
      times.push(performance.now() - start);
    }
  }

  const began = performance.now();
  await Promise.all(Array.from({ length: USERS }, user));
  const seconds = (performance.now() - began) / 1000;

  times.sort((a, b) => a - b);
  const at = (p) => times[Math.ceil((p / 100) * times.length) - 1].toFixed(1);
  return { test: label, requests: total, failed, perSecond: Math.round(total / seconds), p50ms: at(50), p95ms: at(95) };
}

async function withServer(cacheOn, work) {
  const dbPath = path.join(os.tmpdir(), `systemx-load-${Date.now()}.db`);
  const env = { ...process.env, DB_PATH: dbPath, PORT, CACHE_ENABLED: String(cacheOn), LOG_REQUESTS: "false" };
  execFileSync(process.execPath, ["db/setup.js"], { cwd: ROOT, env });
  const server = spawn(process.execPath, ["server.js"], { cwd: ROOT, env });
  try {
    await new Promise((resolve, reject) => {
      server.stdout.once("data", resolve);
      server.once("exit", () => reject(new Error(`Server did not start. Is port ${PORT} busy?`)));
    });
    return await work();
  } finally {
    const closed = new Promise((resolve) => server.once("exit", resolve));
    if (server.exitCode === null && server.kill()) await closed;
    for (const end of ["", "-wal", "-shm"]) fs.rmSync(dbPath + end, { force: true });
  }
}

const read = (name) => () => fetch(`${BASE}/${name}`);
const write = (i) =>
  fetch(`${BASE}/inventory/batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      batchId: `load-test-${i}`,
      updates: [{ branch: "NRT-01", sku: "SKU-1001", delta: 1, reason: "delivery" }],
    }),
  });

async function main() {
  const rows = [];
  for (const cacheOn of [false, true]) {
    const tag = cacheOn ? "cache on" : "cache off";
    await withServer(cacheOn, async () => {
      rows.push(await run(`full stock list, ${tag}`, 2000, read("inventory")));
      rows.push(await run(`zone summary, ${tag}`, 2000, read("inventory/summary")));
      if (cacheOn) rows.push(await run("batch uploads", 500, write));
    });
  }
  console.table(rows);

  const table = rows
    .map((r) => `| ${r.test} | ${r.requests} | ${r.failed} | ${r.perSecond} | ${r.p50ms} | ${r.p95ms} |`)
    .join("\n");
  fs.mkdirSync(path.join(ROOT, "..", "docs"), { recursive: true });
  fs.writeFileSync(
    path.join(ROOT, "..", "docs", "performance.md"),
    `# Load test (${USERS} simulated users)\n\n| Test | Requests | Failed | Requests/s | p50 ms | p95 ms |\n|---|---|---|---|---|---|\n${table}\n`
  );
  console.log("Saved to docs/performance.md");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
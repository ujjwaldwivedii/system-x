const stats = new Map();
const MAX_SAMPLES = 5000;

function record(label, ms) {
  let s = stats.get(label);
  if (!s) {
    s = { count: 0, totalMs: 0, minMs: Infinity, maxMs: 0, samples: [] };
    stats.set(label, s);
  }
  s.count += 1;
  s.totalMs += ms;
  s.minMs = Math.min(s.minMs, ms);
  s.maxMs = Math.max(s.maxMs, ms);
  s.samples.push(ms);
  if (s.samples.length > MAX_SAMPLES) s.samples.shift();
}

function percentile(sorted, p) {
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[index];
}

const round = (n) => Math.round(n * 1000) / 1000;

function snapshot() {
  const out = {};
  for (const [label, s] of stats) {
    const sorted = [...s.samples].sort((a, b) => a - b);
    out[label] = {
      count: s.count,
      avgMs: round(s.totalMs / s.count),
      minMs: round(s.minMs),
      p50Ms: round(percentile(sorted, 50)),
      p95Ms: round(percentile(sorted, 95)),
      maxMs: round(s.maxMs),
    };
  }
  return out;
}

function reset() {
  stats.clear();
}

module.exports = { record, snapshot, reset };
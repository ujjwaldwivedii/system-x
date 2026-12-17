const { performance } = require("perf_hooks");
const metrics = require("../utils/metrics");
const MemoryStore = require("./memoryStore");

const DEFAULT_TTL_SECONDS = Number(process.env.CACHE_TTL_SECONDS) || 60;
const ENABLED = process.env.CACHE_ENABLED !== "false";

let store = new MemoryStore();
const counters = { hits: 0, misses: 0, errors: 0, invalidations: 0 };
const versions = new Map();

function setStore(newStore) {
  store = newStore;
}

function key(group, suffix = "") {
  return `${group}:v${versions.get(group) || 0}:${suffix}`;
}

async function getOrSet(cacheKey, loader, ttlSeconds = DEFAULT_TTL_SECONDS) {
  if (!ENABLED) {
    counters.misses += 1;
    return { value: await loader(), hit: false };
  }

  try {
    const start = performance.now();
    const raw = await store.get(cacheKey);
    metrics.record("cache get", performance.now() - start);

    if (raw !== null) {
      counters.hits += 1;
      return { value: JSON.parse(raw), hit: true };
    }
  } catch (error) {
    counters.errors += 1;
    console.error("[cache] read failed, falling back to the database:", error.message);
  }

  counters.misses += 1;
  const value = await loader();

  try {
    await store.set(cacheKey, JSON.stringify(value), ttlSeconds);
  } catch (error) {
    counters.errors += 1;
    console.error("[cache] write failed:", error.message);
  }

  return { value, hit: false };
}

async function invalidate(cacheKey) {
  try {
    const removed = await store.del(cacheKey);
    counters.invalidations += 1;
    return removed;
  } catch (error) {
    counters.errors += 1;
    console.error("[cache] invalidate failed, the entry will expire by TTL:", error.message);
    return 0;
  }
}

function invalidateGroup(group) {
  versions.set(group, (versions.get(group) || 0) + 1);
  counters.invalidations += 1;
}

async function flush() {
  await store.flush();
  versions.clear();
}

function stats() {
  const lookups = counters.hits + counters.misses;
  return {
    ...counters,
    enabled: ENABLED,
    hitRate: lookups === 0 ? 0 : Math.round((counters.hits / lookups) * 1000) / 1000,
    ttlSeconds: DEFAULT_TTL_SECONDS,
  };
}

module.exports = { getOrSet, key, invalidate, invalidateGroup, flush, stats, setStore, DEFAULT_TTL_SECONDS };
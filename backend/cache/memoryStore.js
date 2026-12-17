class MemoryStore {
  constructor(now = Date.now, maxEntries = 1000) {
    this.map = new Map();
    this.now = now;
    this.maxEntries = maxEntries;
  }

  async get(key) {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= this.now()) {
      this.map.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key, value, ttlSeconds) {
    this.map.set(key, { value, expiresAt: this.now() + ttlSeconds * 1000 });
    if (this.map.size > this.maxEntries) this.sweep();
  }

  async del(key) {
    return this.map.delete(key) ? 1 : 0;
  }

  async flush() {
    this.map.clear();
  }
  sweep() {
    const now = this.now();
    for (const [key, entry] of this.map) {
      if (entry.expiresAt <= now) this.map.delete(key);
    }
    while (this.map.size > this.maxEntries) {
      this.map.delete(this.map.keys().next().value);
    }
  }

  size() {
    return this.map.size;
  }
}

module.exports = MemoryStore;
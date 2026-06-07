// Small async concurrency helper — run fn over items N-at-a-time, preserving
// input order in the results. Keeps the pipeline fast without hammering API
// rate limits. Pure-ish (depends only on the fn passed in), unit-tested.

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const n = Math.max(1, Math.min(limit, items.length || 1));

  async function worker() {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  }

  await Promise.all(Array.from({ length: n }, worker));
  return results;
}

module.exports = { mapLimit };

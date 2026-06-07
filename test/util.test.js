const test = require("node:test");
const assert = require("node:assert");
const { mapLimit } = require("../src/util");

test("mapLimit preserves input order in results", async () => {
  const out = await mapLimit([1, 2, 3, 4, 5], 2, async (n) => n * 10);
  assert.deepEqual(out, [10, 20, 30, 40, 50]);
});

test("mapLimit never exceeds the concurrency limit", async () => {
  let active = 0;
  let peak = 0;
  await mapLimit([1, 2, 3, 4, 5, 6], 2, async () => {
    active++;
    peak = Math.max(peak, active);
    await new Promise((r) => setTimeout(r, 10));
    active--;
  });
  assert.ok(peak <= 2, `peak concurrency ${peak} exceeded 2`);
});

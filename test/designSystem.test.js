const test = require("node:test");
const assert = require("node:assert");
const { validateDesignSystem } = require("../src/designSystem");

test("validateDesignSystem rejects missing tokens", () => {
  assert.throws(() => validateDesignSystem({ components: [] }));
});

test("validateDesignSystem rejects empty pages", () => {
  assert.throws(() =>
    validateDesignSystem({ colors: {}, type: {}, spacing: {}, components: [], voice: "", pages: [] })
  );
});

test("validateDesignSystem accepts a well-formed system", () => {
  const ok = validateDesignSystem({
    colors: { primary: "#111" },
    type: {},
    spacing: {},
    components: [],
    voice: "plain",
    pages: [{ slug: "index" }],
  });
  assert.equal(ok.pages.length, 1);
});

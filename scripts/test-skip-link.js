const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

test("the built homepage skip link targets the focusable main landmark", () => {
  const homepage = readFileSync(join(__dirname, "../build/index.html"), "utf8");
  const [, target] =
    homepage.match(
      /<a\b[^>]*\shref="#([^"]+)"[^>]*>Hopp til hovedinnhold<\/a>/,
    ) ?? [];
  assert.ok(target, "Expected a native skip link to a page fragment");

  const [, mainTag, mainContent] =
    homepage.match(/(<main\b[^>]*>)(.*?)<\/main>/s) ?? [];
  assert.ok(mainTag, "Expected a main landmark");
  assert.ok(mainTag.includes(` id="${target}"`), `Expected #${target} on main`);
  assert.match(mainTag, /\stabindex="-1"/);
  assert.match(mainContent, /<a\b[^>]*href="\/docs\/security-champion-rolle"/);
});

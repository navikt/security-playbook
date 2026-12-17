const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const html = readFileSync(
  join(__dirname, "../build/docs/goldenpath/index.html"),
  "utf8",
);
const list = html.match(/<ol class="list_[^"]+">(.*?)<\/ol>/s);
assert.ok(list, "Expected the Golden Path recipe list");
const recipes = list[1].split(/<li class="row_[^"]+">/).slice(1);
assert.ok(recipes.length > 1, "Expected multiple recipes");

test("recipe titles are numbered level-two headings without Tab stops", () => {
  for (const [index, recipe] of recipes.entries()) {
    const heading = recipe.match(/<h2\b[^>]*>.*?<\/h2>/s);
    assert.ok(heading, `Expected a heading for recipe ${index + 1}`);
    assert.doesNotMatch(heading[0], /\b(?:tabindex|aria-hidden)=/i);
    const title = heading[0].replace(/<[^>]*>/g, "").trim();
    const number = String(index + 1).padStart(2, "0");
    assert.match(title, new RegExp(`^${number}\\s+\\S`));
    if (index === 0) {
      assert.equal(title, "01 Bruk Nais-standarder");
    }
  }
});

test("Les mer is the last control in each recipe's source order", () => {
  let hasSnippetControls = false;
  for (const recipe of recipes) {
    assert.doesNotMatch(recipe, /\btabindex="\+?0*[1-9]\d*"/i);
    const controls = recipe.match(
      /<(?:a|button|input|select|textarea)\b[^>]*>|<[a-z][^>]*\btabindex="0"[^>]*>/gi,
    );
    assert.ok(controls, "Expected recipe controls");
    assert.match(controls.at(-1), /^<a\b[^>]*aria-label="Les mer om /);
    hasSnippetControls ||= controls.length > 1;
  }
  assert.ok(hasSnippetControls, "Expected at least one interactive snippet");
});

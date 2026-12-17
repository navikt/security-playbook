const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const topicIds = [
  "risiko",
  "utviklermiljo",
  "bygg-og-drift",
  "tilgang",
  "app-sikkerhet",
  "logging",
  "testing",
];

test("the guide index links to all seven focusable topic headings above their guide titles", () => {
  const html = readFileSync(
    join(__dirname, "../build/docs/sikker-utvikling/index.html"),
    "utf8",
  );
  const nav = html.match(
    /<nav\b[^>]* aria-labelledby="topic-index-label"[^>]*>(.*?)<\/nav>/s,
  );
  assert.ok(nav, "Expected a labeled inline table of contents");
  assert.match(
    nav[1],
    /id="topic-index-label"[^>]*><strong>Hopp til tema<\/strong>/,
  );
  assert.deepEqual(
    [...nav[1].matchAll(/<a\b[^>]* href="#([^"]+)"[^>]*>[^<]+<\/a>/g)].map(
      ([, id]) => id,
    ),
    topicIds,
  );

  for (const id of topicIds) {
    const section = html.match(
      new RegExp(
        `<section aria-labelledby="${id}"[^>]*>(.*?)<\\/section>\\s*<\\/section>`,
        "s",
      ),
    );
    assert.ok(section, `Expected a section for #${id}`);
    assert.ok(nav.index < section.index, "Expected the TOC above all topics");
    const [heading] = section[1].match(/^<h2\b[^>]*>/) ?? [];
    assert.ok(heading, `Expected an h2 heading for #${id}`);
    assert.ok(heading.includes(` id="${id}"`));
    assert.ok(heading.includes(' tabindex="-1"'));
    assert.match(heading, / class="[^"]*\banchor\b/);
    const cards = section[1].match(/<article\b[^>]*>.*?<\/article>/gs) ?? [];
    assert.ok(cards.length > 0, `Expected guide cards under #${id}`);
    for (const card of cards) {
      assert.match(
        card,
        /<h3\b[^>]*>.*?<\/h3>/s,
        `Expected an h3 card title under #${id}`,
      );
    }
  }
});

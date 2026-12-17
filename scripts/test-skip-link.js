const assert = require("node:assert/strict");
const test = require("node:test");
const { readBuiltPage } = require("./read-built-page");

test("the built homepage skip link targets the focusable main landmark", () => {
  const homepage = readBuiltPage();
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

test("the built docs offer an early jump to the focusable desktop TOC", () => {
  const doc = readBuiltPage("docs/verktoy/dependabot");
  const article = doc.match(/<article\b[^>]*>.*?<\/article>/s)?.[0];
  assert.ok(article, "Expected a documentation article");

  const shortcut = article.match(
    /<a\b[^>]*\shref="#([^"]+)"[^>]*>Hopp til innholdsfortegnelsen<\/a>/,
  );
  assert.ok(shortcut, "Expected a native shortcut to the table of contents");
  assert.ok(shortcut.index < article.indexOf('class="theme-doc-markdown'));
  assert.match(article, /theme-doc-toc-mobile/);

  const toc = [...doc.matchAll(/<nav\b([^>]*)>(.*?)<\/nav>/gs)].find(
    ([, attributes]) => attributes.includes(` id="${shortcut[1]}"`),
  );
  assert.ok(toc, "Expected the shortcut to target a navigation landmark");
  assert.match(toc[1], /\stabindex="-1"/);
  assert.match(toc[2], /theme-doc-toc-desktop/);
  assert.match(toc[2], /<a\b[^>]*href="#[^"]+"/);
});

test("the built docs omit the TOC shortcut on pages without a TOC", () => {
  const doc = readBuiltPage("docs/om-nettverket");
  assert.doesNotMatch(doc, /Hopp til innholdsfortegnelsen/);
});

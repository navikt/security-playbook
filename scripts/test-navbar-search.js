const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { createRequire } = require("node:module");
const { join } = require("node:path");
const test = require("node:test");
const { compileFunction } = require("node:vm");
const createLunrSearchAdapter = require("../src/search/lunr-adapter");
const { buildDir, readBuiltPage } = require("./read-built-page");

const plugin = createRequire(require.resolve("docusaurus-lunr-search"));

function loadSearchModule(name, dependencies) {
  const source = readFileSync(
    plugin.resolve(`./theme/SearchBar/${name}.js`),
    "utf8",
  )
    .replace(/^import .*;$/gm, "")
    .replace(/^export default (\w+);$/m, "return $1;");
  return compileFunction(
    source,
    Object.keys(dependencies),
  )(...Object.values(dependencies));
}

function loadSearch() {
  const lunr = plugin("lunr");
  const { searchDocs, options } = require(join(buildDir, "search-doc.json"));
  if (!lunr.stemmerSupport) {
    plugin("lunr-languages/lunr.stemmer.support")(lunr);
    for (const language of options.languages) {
      plugin(`lunr-languages/lunr.${language}`)(lunr);
    }
  }
  const Adapter = createLunrSearchAdapter(lunr);
  const index = require(join(buildDir, "lunr-index.json"));
  const client = new Adapter(searchDocs, index, "/", options.maxHits ?? 5);
  // Only stub the DOM dependency; exercise the actual autocomplete source and formatter.
  const $ = {
    extend: Object.assign,
    each: (object, callback) =>
      Object.keys(object).forEach((key) => callback(key, object[key])),
  };
  const utils = loadSearchModule("utils", { $ });
  const DocSearch = loadSearchModule("DocSearch", { $, utils });
  const source = DocSearch.prototype.getAutocompleteSource.call({ client });
  return {
    client,
    suggestions: (query) => new Promise((resolve) => source(query, resolve)),
  };
}

const dependabot = "/docs/verktoy/dependabot";
const gradle = `${dependabot}#oppsett-gradle-buildgradlekts--buildgradle`;
const setup = `${dependabot}#oppsett-av-dependabot`;

test("the first navbar search suggestion is the most specific destination", async () => {
  const { suggestions } = loadSearch();
  for (const [query, url] of [
    ["dependabot gradle", gradle],
    ["dependabot", dependabot],
    ["logging", "/docs/sikker-utvikling/logging"],
  ]) {
    const hits = await suggestions(query);
    assert.equal(hits[0]?.url, url, query);
  }
});

test("navbar search ranks an exact section heading containing punctuation first", async () => {
  const { suggestions } = loadSearch();
  const hits = await suggestions("Artikler/blogposts");
  assert.equal(
    hits[0]?.url,
    "/docs/lenker#artiklerblogposts",
    `Returned URLs: ${hits.map(({ url }) => url).join(", ") || "(none)"}`,
  );
});

test("navbar search keeps one result per URL without merging distinct sections", async () => {
  const { client, suggestions } = loadSearch();
  const hits = await suggestions("oppsett gradle");
  const urls = hits.map(({ url }) => url);
  assert.equal(new Set(urls).size, urls.length, urls.join("\n"));
  assert.ok(urls.includes(gradle));
  assert.match(
    hits.find(({ url }) => url === setup)?.text ?? "",
    />gradle<\/span>/i,
  );
  assert.equal(hits.length, 5);
  assert.deepEqual(
    urls,
    (await client.search("oppsett gradle")).map(({ url }) => url),
  );
});

function readBuiltStyles() {
  const cssDir = join(buildDir, "assets/css");
  return readdirSync(cssDir)
    .filter((name) => name.endsWith(".css"))
    .map((name) => readFileSync(join(cssDir, name), "utf8"))
    .join("\n");
}

function getCompactSearchStyles(css) {
  return Array.from(
    css.matchAll(
      /@media\s*\(max-width:\s*420px\)\s*\{((?:[^{}]+\{[^{}]*\})+)\}/g,
    ),
    ([, rules]) => rules,
  ).join("\n");
}

test("the built homepage only exposes the compact search toggle at compact widths", () => {
  const homepage = readBuiltPage();
  const toggle = homepage.match(/<[^>]+class="search-icon"[^>]*>/)?.[0];
  assert.match(toggle ?? "", /^<button\b/, "Search needs a native toggle");
  assert.match(toggle, /\baria-label="Search"/);
  assert.match(toggle, /\baria-expanded="false"/);
  assert.match(toggle, /\baria-controls="search_input_react"/);
  assert.match(homepage, /<input[^>]+id="search_input_react"/);

  const css = readBuiltStyles();
  assert.match(css, /\.search-icon\s*\{[^}]*display:\s*none/);
  const compact = getCompactSearchStyles(css);
  assert.ok(
    /\.search-icon\s*\{[^}]*display:\s*inline-block/.test(compact),
    "Expected the search toggle to be visible at compact widths",
  );
  assert.match(
    compact,
    /\.search-bar:not\(:focus\)\s*(?:,[^{}]+)?\{[^}]*display:\s*none/,
  );
  assert.match(css, /\.search-icon:focus\s*\{[^}]*display:\s*inline-block/);
  assert.match(
    compact,
    /\.navbar__search\s*>\s*\.search-icon\[aria-expanded=(?:"true"|true)\]\s*(?:,[^{}]+)?\{[^}]*display:\s*none/,
    "Expected the standalone search toggle to be hidden when expanded",
  );
});

test("compact expanded search makes room for a second row and anchors suggestions to it", () => {
  const compact = getCompactSearchStyles(readBuiltStyles());
  const expandedNavbar = String.raw`\.navbar:has\([^{}]*\.search-icon\[aria-expanded=(?:"true"|true)\][^{}]*\)`;
  assert.match(
    compact,
    new RegExp(String.raw`${expandedNavbar}\s*\{[^}]*height:\s*auto`),
  );
  assert.match(
    compact,
    new RegExp(
      String.raw`${expandedNavbar}\s*>\s*\.navbar__inner\s*\{[^}]*display:\s*grid`,
    ),
  );
  assert.match(
    compact,
    /\.navbar__items--right\s*>\s*:has\([^{}]*aria-expanded=(?:"true"|true)[^{}]*\)\s*\{[^}]*position:\s*static/,
  );
  assert.match(
    compact,
    new RegExp(
      String.raw`${expandedNavbar}[^{}]*\.ds-dropdown-menu\s*\{(?=[^}]*position:\s*absolute\s*!important)(?=[^}]*top:\s*100%\s*!important)`,
    ),
  );
});

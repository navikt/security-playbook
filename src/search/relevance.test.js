const assert = require("node:assert/strict");
const test = require("node:test");
const { createSearchRelevance } = require("./relevance");

const match = (ref, score, ...terms) => ({ ref, score, terms });
const section = (title, url, fields) => ({ type: 1, title, url, ...fields });
const urls = (results) => results.map(({ doc }) => doc.url);

test("adds exact guide slugs and section titles missing from lookup results", () => {
  const docs = [
    { type: 0, title: "Configure your project", url: "/setup-gradle/" },
    section("Setup / Gradle", "/java#gradle"),
    section("Gradle notes", "/notes#gradle", { pageTitle: "Setup" }),
    section("Appendix", "/appendix"),
  ];
  const search = createSearchRelevance(docs, () => [match(3, 10), match(2, 1)], 4);
  assert.deepEqual(urls(search("SETUP / Gradle")), [
    "/setup-gradle/",
    "/java#gradle",
    "/notes#gradle",
    "/appendix",
  ]);
});

test("keeps the highest ranked hit per destination before applying the limit", () => {
  const docs = [
    section("Build", "/java#build"),
    section("Build details", "https://search.invalid/java#build"),
    section("Deployment", "/java#deployment"),
    section("Appendix", "/appendix"),
  ];
  const search = createSearchRelevance(docs, () => [
    match(1, 4), match(0, 3), match(2, 2), match(3, 1),
  ], 2);
  assert.deepEqual(urls(search("details")), [
    "https://search.invalid/java#build",
    "/java#deployment",
  ]);
});

test("uses a duplicate destination for snippet context without replacing the winning title", () => {
  const url = "/java#build";
  const docs = [
    section("Gradle", url, { content: "Gradle examples" }),
    section("Other details", url, { content: "Configure Gradle plugins" }),
  ];
  const search = createSearchRelevance(docs, () => [
    match(0, 4, { title: { position: [[0, 6]] }, content: { position: [[0, 6]] } }),
    match(1, 1, { content: { position: [[10, 6]] } }),
  ], 5);
  assert.deepEqual(search("gradle"), [{
    doc: docs[0],
    title: [0, 6],
    keywords: undefined,
    snippet: { before: "Configure ", match: "Gradle", after: " plugins" },
  }]);
});

test("does not look up a query with no words", () => {
  const search = createSearchRelevance([], () => assert.fail("lookup called"), 5);
  assert.deepEqual(search(" / "), []);
});

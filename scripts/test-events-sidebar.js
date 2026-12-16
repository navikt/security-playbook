const assert = require("node:assert/strict");
const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const eventsDir = join(__dirname, "../build/docs/events");

function readEventPage(slug = "") {
  return readFileSync(join(eventsDir, slug, "index.html"), "utf8");
}

function getArchiveSlugs() {
  return readdirSync(eventsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function assertOverviewOnlySidebar(html) {
  const sidebar = html.match(
    /<nav\b[^>]* aria-label="Docs sidebar"[^>]*>(.*?)<\/nav>/s,
  );
  assert.ok(sidebar, "Expected a documentation sidebar");

  const eventLinks = [
    ...sidebar[1].matchAll(/<a\b[^>]* href="(\/docs\/events(?:\/[^"]*)?)"[^>]*>/g),
  ];
  assert.deepEqual(
    eventLinks.map(([, href]) => href),
    ["/docs/events/"],
    "Expected only the Events overview in the sidebar",
  );
  return {
    link: eventLinks[0][0],
    listItem: sidebar[1].slice(0, eventLinks[0].index).match(/<li\b[^>]*>$/)?.[0],
  };
}

test("the docs sidebar links to the Events overview without individual events", () => {
  const { link } = assertOverviewOnlySidebar(readEventPage());
  assert.match(link, /aria-current="page"/);
});

test("an event page keeps its sidebar, Events breadcrumb, and previous and next links", () => {
  const slugs = getArchiveSlugs();
  assert.ok(slugs.length >= 3, "Expected at least three event pages");
  const slug = slugs[Math.floor(slugs.length / 2)];
  const html = readEventPage(slug);
  const { link, listItem } = assertOverviewOnlySidebar(html);
  assert.match(listItem ?? "", /class="[^"]*\bactiveSection_/);
  assert.doesNotMatch(link, /aria-current=/);

  const breadcrumbs = html.match(
    /<nav\b[^>]* aria-label="Breadcrumbs"[^>]*>(.*?)<\/nav>/s,
  );
  assert.match(breadcrumbs?.[1] ?? "", /href="\/docs\/events\/"/);

  const pagination = html.match(
    /<nav\b[^>]* aria-label="Docs pages navigation"[^>]*>(.*?)<\/nav>/s,
  );
  assert.ok(pagination, "Expected event pagination");
  const archivePaths = new Set(slugs.map((event) => `/docs/events/${event}`));
  archivePaths.delete(`/docs/events/${slug}`);
  const neighbors = [];
  for (const direction of ["prev", "next"]) {
    const href = pagination[1].match(
      new RegExp(
        `<a\\b[^>]*class="[^"]*\\bpagination-nav__link--${direction}\\b[^"]*"[^>]* href="([^"]+)"`,
      ),
    )?.[1];
    assert.ok(href, `Expected a ${direction} event link`);
    const path = href.replace(/\/$/, "");
    assert.ok(archivePaths.has(path), `Expected ${href} to link to another event`);
    neighbors.push(path);
  }
  assert.notEqual(neighbors[0], neighbors[1], "Expected distinct event links");
});

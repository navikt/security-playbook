const assert = require("node:assert/strict");
const { readdirSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { buildDir, readBuiltPage } = require("./read-built-page");

const eventsRoute = "docs/events";
const eventsDir = join(buildDir, eventsRoute);

function readEventPage(slug = "") {
  return readBuiltPage(join(eventsRoute, slug));
}

function getArchiveSlugs() {
  return readdirSync(eventsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function getNavigation(html, label) {
  const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const navigation = html.match(
    new RegExp(`<nav\\b[^>]* aria-label="${escapedLabel}"[^>]*>(.*?)</nav>`, "s"),
  );
  assert.ok(navigation, `Expected a navigation landmark labeled "${label}"`);
  return navigation[1];
}

function assertOverviewOnlySidebar(html) {
  const sidebar = getNavigation(html, "Docs sidebar");
  const eventLinks = [
    ...sidebar.matchAll(/<a\b[^>]* href="(\/docs\/events(?:\/[^"]*)?)"[^>]*>/g),
  ];
  assert.deepEqual(
    eventLinks.map(([, href]) => href),
    ["/docs/events/"],
    "Expected only the Events overview in the sidebar",
  );
  return {
    link: eventLinks[0][0],
    listItem: sidebar.slice(0, eventLinks[0].index).match(/<li\b[^>]*>$/)?.[0],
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

  const breadcrumbs = getNavigation(html, "Breadcrumbs");
  assert.match(breadcrumbs, /href="\/docs\/events\/"/);

  const pagination = getNavigation(html, "Docs pages navigation");
  const archivePaths = new Set(slugs.map((event) => `/docs/events/${event}`));
  archivePaths.delete(`/docs/events/${slug}`);
  const neighbors = [];
  for (const direction of ["prev", "next"]) {
    const href = pagination.match(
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

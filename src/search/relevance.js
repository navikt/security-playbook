const GUIDE_TYPE = 0;
const words = (text) => (text || "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const destination = (doc) => new URL(doc.url, "https://search.invalid").href;

function addToGroup(groups, key, value) {
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(value);
}

function previewRange(content, [start, length]) {
  let previewStart = start;
  let previewEnd = start + length;
  let ellipsesBefore = true;
  let ellipsesAfter = true;
  for (let k = 0; k < 3; k++) {
    const space = content.lastIndexOf(" ", previewStart - 2);
    const dot = content.lastIndexOf(".", previewStart - 2);
    if (dot > 0 && dot > space) {
      previewStart = dot + 1;
      ellipsesBefore = false;
      break;
    }
    if (space < 0) {
      previewStart = 0;
      ellipsesBefore = false;
      break;
    }
    previewStart = space + 1;
  }
  for (let k = 0; k < 10; k++) {
    const space = content.indexOf(" ", previewEnd + 1);
    const dot = content.indexOf(".", previewEnd + 1);
    if (dot > 0 && dot < space) {
      previewEnd = dot;
      ellipsesAfter = false;
      break;
    }
    if (space < 0) {
      previewEnd = content.length;
      ellipsesAfter = false;
      break;
    }
    previewEnd = space;
  }
  return { previewStart, previewEnd, ellipsesBefore, ellipsesAfter };
}

function bestSnippet(candidates) {
  let best;
  for (const { doc, terms } of candidates) {
    const bodyTerms = terms.filter((term) => term.content);
    for (const term of bodyTerms) {
      for (const position of term.content.position) {
        const range = previewRange(doc.content, position);
        const coverage = bodyTerms.filter(({ content }) =>
          content.position.some(([start, length]) =>
            start >= range.previewStart && start + length <= range.previewEnd,
          ),
        ).length;
        // For equally relevant previews, highlight what the heading does not show.
        const addsContext = Number(!term.title);
        if (!best || coverage > best.coverage ||
            (coverage === best.coverage && addsContext > best.addsContext)) {
          best = { content: doc.content, position, range, coverage, addsContext };
        }
      }
    }
  }
  if (!best) return undefined;
  const [start, length] = best.position;
  const end = start + length;
  const { previewStart, previewEnd, ellipsesBefore, ellipsesAfter } = best.range;
  return {
    before: (ellipsesBefore ? "... " : "") + best.content.substring(previewStart, start),
    match: best.content.substring(start, end),
    after: best.content.substring(end, previewEnd) + (ellipsesAfter ? " ..." : ""),
  };
}

// lookup returns { ref, score, terms } candidates. Refs index the document array;
// each term holds matched field positions as [start, length] pairs.
function createSearchRelevance(docs, lookup, maxHits) {
  const guideNames = new Map();
  const sectionNames = new Map();
  docs.forEach((doc, ref) => {
    const names = new Set([words(doc.title).join(" ")]);
    const isGuide = doc.type === GUIDE_TYPE;
    if (isGuide) {
      const slug = doc.url.split(/[?#]/)[0].split("/").filter(Boolean).pop();
      names.add(words(slug).join(" "));
    }
    for (const name of names) {
      addToGroup(isGuide ? guideNames : sectionNames, name, String(ref));
    }
  });

  return (input) => {
    const inputWords = words(input);
    if (!inputWords.length) return [];
    const queryWords = [...new Set(inputWords)];
    const exactName = inputWords.join(" ");
    const exactGuides = new Set(guideNames.get(exactName));
    const exactSections = new Set(sectionNames.get(exactName));
    const matches = new Map(lookup(input).map((match) => [String(match.ref), match]));
    for (const ref of [...exactGuides, ...exactSections]) {
      if (!matches.has(ref)) matches.set(ref, { score: 0, terms: [] });
    }

    const ranked = Array.from(matches, ([ref, { score, terms }]) => {
      const doc = docs[ref];
      const heading = new Set(words(doc.title));
      const guide = new Set(words(doc.pageTitle));
      const headingMatches = queryWords.filter((word) => heading.has(word)).length;
      const contextualMatch = headingMatches > 0 &&
        queryWords.every((word) => heading.has(word) || guide.has(word));
      const rank = exactGuides.has(ref) ? queryWords.length + 2
        : exactSections.has(ref) ? queryWords.length + 1
        : contextualMatch ? headingMatches : 0;
      return { doc, terms, rank, score };
    }).sort((a, b) => b.rank - a.rank || b.score - a.score);

    const byDestination = new Map();
    for (const candidate of ranked) {
      addToGroup(byDestination, destination(candidate.doc), candidate);
    }

    return Array.from(byDestination.values()).slice(0, maxHits).map((candidates) => {
      const [{ doc, terms }] = candidates;
      const title = terms.find((term) => term.title)?.title.position[0];
      const keywords = terms.find((term) => term.keywords)?.keywords.position[0];
      return { doc, title, keywords, snippet: bestSnippet(candidates) };
    });
  };
}

module.exports = { createSearchRelevance, GUIDE_TYPE };

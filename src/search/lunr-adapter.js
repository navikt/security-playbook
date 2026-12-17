const { createSearchRelevance, GUIDE_TYPE } = require("./relevance");

const highlight = (text) =>
  `<span class="algolia-docsearch-suggestion--highlight">${text}</span>`;

function highlightAt(text, [start, length]) {
  const end = start + length;
  return text.substring(0, start) + highlight(text.substring(start, end)) + text.substring(end);
}

function toHit({ doc, title, keywords, snippet }) {
  const isGuide = doc.type === GUIDE_TYPE;
  let formattedTitle = doc.title;
  if (title) {
    formattedTitle = highlightAt(doc.title, title);
  } else if (keywords && !snippet) {
    formattedTitle += `<br /><i>Keywords: ${highlightAt(doc.keywords, keywords)}</i>`;
  }
  return {
    hierarchy: {
      lvl0: doc.pageTitle || doc.title,
      lvl1: isGuide ? null : doc.title,
    },
    url: doc.url,
    version: doc.version,
    _snippetResult: snippet ? {
      content: {
        value: snippet.before + highlight(snippet.match) + snippet.after,
        matchLevel: "full",
      },
    } : null,
    _highlightResult: {
      hierarchy: {
        lvl0: { value: isGuide ? formattedTitle : doc.pageTitle },
        lvl1: isGuide ? null : { value: formattedTitle },
      },
    },
  };
}

module.exports = function createLunrSearchAdapter(lunr) {
  lunr.tokenizer.separator = /[\s\-/]+/;
  return class LunrSearchAdapter {
    constructor(docs, searchIndex, _baseUrl, maxHits) {
      const index = lunr.Index.load(searchIndex);
      this.results = createSearchRelevance(docs, (input) => {
        const tokens = lunr.tokenizer(input);
        return index.query((query) => {
          query.term(tokens, { boost: 10 });
          query.term(tokens, { wildcard: lunr.Query.wildcard.TRAILING });
        }).map(({ ref, score, matchData }) => ({
          ref,
          score,
          terms: Object.values(matchData.metadata),
        }));
      }, maxHits);
    }

    async search(input) {
      return this.results(input).map(toHit);
    }
  };
};

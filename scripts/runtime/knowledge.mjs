const tokenize = (text) =>
  [
    ...new Set(
      String(text)
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .match(/[a-z0-9]+/g) || [],
    ),
  ].filter(
    (t) =>
      t.length > 2 &&
      ![
        "the",
        "and",
        "what",
        "how",
        "with",
        "can",
        "you",
        "your",
        "for",
        "que",
        "como",
        "con",
        "del",
        "las",
        "los",
        "una",
        "por",
        "para",
        "esta",
        "this",
        "about",
      ].includes(t),
  );
export function rankKnowledge(sources, question, locale, maximum = 8) {
  const terms = tokenize(question);
  const rows = sources.map((source, index) => ({
    source,
    index,
    title: new Set(tokenize(source.title[locale])),
    body: new Set(tokenize(source.text[locale])),
  }));
  for (const row of rows)
    row.score = terms.reduce(
      (score, t) =>
        score +
        (row.title.has(t) ? 4 : row.body.has(t) ? 1 : 0) *
          Math.log(
            1 +
              rows.length /
                (1 +
                  rows.filter((r) => r.body.has(t) || r.title.has(t)).length),
          ),
      0,
    );
  return rows
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, maximum)
    .map((r) => r.source);
}
// This exact phrase describes the need for human review; it does not assign a license to anyone.
export const normalizeBoundaryText = (text) =>
  text.replace(/\blicensed human review\b/gi, "human review");

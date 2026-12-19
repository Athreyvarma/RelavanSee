const stop = new Set(
  "the and for from this with that app idea build make want create using platform users user online system project based application which will into help helps allows can their should web".split(
    " ",
  ),
);
export function terms(text) {
  return (
    text
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter((t) => t.length > 2 && !stop.has(t)) || []
  );
}

export function rank(idea, projects) {
  const docs = [
    terms(idea),
    ...projects.map((p) => terms(p.name + " " + p.description)),
  ];
  const vocabulary = [...new Set(docs.flat())];
  const vectors = docs.map((words) =>
    vocabulary.map((term) => {
      const count = words.filter((word) => word === term).length;
      const frequency = docs.filter((d) => d.includes(term)).length;
      return count * (1 + Math.log((1 + docs.length) / (1 + frequency)));
    }),
  );
  const norm = (v) => Math.hypot(...v);
  const query = vectors[0];
  return projects
    .map((p, i) => {
      const other = vectors[i + 1];
      const dot = query.reduce((sum, n, j) => sum + n * other[j], 0);
      const score = Math.round((100 * dot) / (norm(query) * norm(other) || 1));
      return {
        ...p,
        score,
        shared: vocabulary.filter((_, j) => query[j] && other[j]),
      };
    })
    .sort((a, b) => b.score - a.score);
}

export async function search(words) {
  const url = new URL("https://api.github.com/search/repositories");
  url.searchParams.set(
    "q",
    words.slice(0, 2).join(" ") + " in:name,description",
  );
  url.searchParams.set("per_page", "8");
  const response = await fetch(url, {
    headers: { "User-Agent": "RelavanSee" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Search unavailable");
  const { items } = await response.json();
  return items.map((p) => ({
    name: p.full_name,
    description: (p.description || "").slice(0, 400),
    url: p.html_url,
  }));
}

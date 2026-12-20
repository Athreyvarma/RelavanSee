// Common English stopwords plus generic software/project filler words so
// domain-specific terms (e.g. food, restaurant, ngo, donation) are prioritized.
export const STOPWORDS = new Set([
  "the", "and", "for", "from", "this", "that", "with", "have", "has", "had",
  "was", "were", "are", "been", "being", "will", "would", "shall", "should",
  "could", "can", "may", "might", "must", "into", "onto", "upon", "about",
  "above", "after", "again", "against", "all", "also", "any", "because",
  "before", "below", "between", "both", "but", "does", "did", "doing", "done",
  "down", "during", "each", "few", "more", "most", "much", "need", "needs",
  "other", "our", "out", "over", "own", "same", "some", "such", "than", "then",
  "there", "these", "they", "their", "them", "those", "through", "too", "under",
  "until", "very", "what", "when", "where", "which", "while", "who", "whom",
  "why", "you", "your", "yourself", "how", "not", "only", "just", "like",
  "app", "apps", "application", "applications", "mobile", "web", "website",
  "platform", "platforms", "system", "systems", "project", "projects", "idea",
  "ideas", "tool", "tools", "software", "solution", "solutions", "service",
  "services", "build", "building", "make", "making", "create", "creating",
  "develop", "developing", "design", "designing", "want", "wants", "using",
  "used", "use", "uses", "based", "online", "digital", "smart", "simple",
  "easy", "modern", "new", "help", "helps", "helping", "allow", "allows",
  "allowing", "enable", "enables", "enabling", "provide", "provides", "user",
  "users", "people", "person", "way", "ways", "thing", "things", "something",
  "anyone", "everyone", "connect", "connects", "connecting", "connection",
  "manage", "managing", "management", "data", "information", "feature",
  "features", "support", "supports", "time", "real", "local", "good", "better",
  "best", "work", "works", "working", "via", "etc",
]);

export const LOW_INFO_TOKENS = new Set([
  "test", "testing", "asdf", "qwerty", "lorem", "ipsum", "foo", "bar", "baz",
  "hello", "world", "sample", "example", "demo", "null", "undefined", "none",
]);

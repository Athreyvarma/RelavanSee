/**
 * Build vocabulary across all tokenized documents.
 */
export function buildVocabulary(documents) {
  if (!Array.isArray(documents)) return [];
  const vocabSet = new Set();
  for (const doc of documents) {
    if (!Array.isArray(doc)) continue;
    for (const token of doc) {
      vocabSet.add(token);
    }
  }
  return [...vocabSet];
}

/**
 * Term Frequency normalized by document length (0 for empty docs).
 */
export function computeTermFrequency(tokens) {
  const tf = new Map();
  if (!Array.isArray(tokens) || tokens.length === 0) return tf;
  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }
  const length = tokens.length;
  for (const [term, count] of tf.entries()) {
    tf.set(term, count / length);
  }
  return tf;
}

/**
 * Smoothed Inverse Document Frequency so rare terms receive higher weight
 * and division by zero is impossible.
 */
export function computeInverseDocumentFrequency(documents, vocabulary) {
  const idf = new Map();
  const totalDocs = Array.isArray(documents) ? documents.length : 0;
  for (const term of vocabulary) {
    let docsWithTerm = 0;
    for (const doc of documents) {
      if (Array.isArray(doc) && doc.includes(term)) {
        docsWithTerm += 1;
      }
    }
    idf.set(term, 1 + Math.log((1 + totalDocs) / (1 + docsWithTerm)));
  }
  return idf;
}

/**
 * Convert tokenized documents into dense TF-IDF vectors aligned with vocabulary.
 */
export function computeTfIdfVectors(documents) {
  const safeDocs = Array.isArray(documents) ? documents : [];
  const vocabulary = buildVocabulary(safeDocs);
  const idf = computeInverseDocumentFrequency(safeDocs, vocabulary);

  const vectors = safeDocs.map((doc) => {
    const tf = computeTermFrequency(doc);
    return vocabulary.map((term) => (tf.get(term) || 0) * (idf.get(term) || 0));
  });

  return { vocabulary, idf, vectors };
}

const OPEN_LIBRARY_SEARCH_URL = 'https://openlibrary.org/search.json';

const firstString = (val) => {
  if (Array.isArray(val)) return String(val[0] || '').trim();
  return String(val || '').trim();
};

export const normalizeOpenLibraryDoc = (doc) => {
  if (!doc || !doc.title) return null;
  const author = Array.isArray(doc.author_name)
    ? doc.author_name.slice(0, 2).join(', ')
    : firstString(doc.author_name);
  const coverId = Number(doc.cover_i);
  const posterUrl =
    Number.isFinite(coverId) && coverId > 0
      ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
      : '';
  const subjects = Array.isArray(doc.subject) ? doc.subject.slice(0, 3).join(', ') : '';
  const firstSentence = firstString(doc.first_sentence);
  const workKey = String(doc.key || '').trim();

  return {
    title: String(doc.title).trim(),
    author: author || '',
    releaseYear: doc.first_publish_year ? String(doc.first_publish_year) : '',
    genre: subjects.slice(0, 200),
    plot: firstSentence.slice(0, 2000),
    posterUrl,
    url: workKey ? `https://openlibrary.org${workKey}` : '',
  };
};

export const fetchBookMetadata = async (title, author = '') => {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return null;

  const params = new URLSearchParams({
    title: cleanTitle,
    limit: '3',
    fields: 'key,title,author_name,first_publish_year,cover_i,subject,first_sentence',
  });
  const cleanAuthor = String(author || '').trim();
  if (cleanAuthor) params.set('author', cleanAuthor);

  try {
    const res = await fetch(`${OPEN_LIBRARY_SEARCH_URL}?${params.toString()}`);
    if (!res.ok) return null;
    const json = await res.json();
    const docs = Array.isArray(json?.docs) ? json.docs : [];
    const best = docs.find((d) => d?.cover_i) || docs[0];
    return normalizeOpenLibraryDoc(best);
  } catch {
    return null;
  }
};

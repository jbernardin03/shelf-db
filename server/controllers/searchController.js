const { HttpError } = require('../middleware/errorHandler');

// Calls the Open Library Search API (no API key needed).
async function searchBooks(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    if (!q) throw new HttpError(400, 'Search query is required');

    const url =
      'https://openlibrary.org/search.json?limit=12' +
      '&fields=key,title,author_name,cover_i,first_publish_year' +
      '&q=' + encodeURIComponent(q);

    let response;
    try {
      response = await fetch(url, {
        headers: { 'User-Agent': 'ShelfClassProject (student project)' },
        signal: AbortSignal.timeout(8000),
      });
    } catch (e) {
      throw new HttpError(502, 'Could not reach Open Library. Try again in a moment.');
    }
    if (!response.ok) throw new HttpError(502, 'Open Library returned an error');

    const data = await response.json();
    const results = (data.docs || []).map((d) => ({
      key: d.key,
      title: d.title,
      author: d.author_name ? d.author_name.join(', ') : 'Unknown author',
      year: d.first_publish_year || null,
      cover_url: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
    }));
    res.json(results);
  } catch (err) {
    next(err);
  }
}

module.exports = { searchBooks };

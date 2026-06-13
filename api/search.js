export default async function handler(req, res) {
  const { q, pageSize = 12 } = req.query;
  const NEWS_API_KEY = process.env.NEWS_API_KEY;

  try {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(q)}&language=en&sortBy=publishedAt&pageSize=${pageSize}&apiKey=${NEWS_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    const articles = data.articles?.filter(
      (a) => a.title && a.title !== "[Removed]" && a.urlToImage
    ) || [];
    res.status(200).json({ articles });
  } catch (err) {
    res.status(500).json({ error: "Failed to search news" });
  }
}
export default async function handler(req, res) {
  const { category = "technology", pageSize = 12, page = 1 } = req.query;
  const NEWS_API_KEY = process.env.NEWS_API_KEY;

  try {
    const url = `https://newsapi.org/v2/top-headlines?category=${category}&language=en&pageSize=${pageSize}&page=${page}&apiKey=${NEWS_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    const articles = data.articles?.filter(
      (a) => a.title && a.title !== "[Removed]" && a.urlToImage
    ) || [];

    res.status(200).json({ articles });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch news" });
  }
}
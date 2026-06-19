export default async function handler(req, res) {
  const { category = "technology", pageSize = 10, page = 1 } = req.query;
  const GNEWS_KEY = process.env.GNEWS_API_KEY;

  try {
    const url = `https://gnews.io/api/v4/top-headlines?category=${category}&lang=en&country=in&max=${pageSize}&source=ndtv.com&apikey=${GNEWS_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    const articles = data.articles?.map(a => ({
      title: a.title,
      description: a.description,
      url: a.url,
      urlToImage: a.image,
      publishedAt: a.publishedAt,
      source: { name: a.source.name },
      content: a.content,
    })) || [];

    res.status(200).json({ articles });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch news" });
  }
}
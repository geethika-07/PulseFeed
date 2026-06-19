export default async function handler(req, res) {
  const { q } = req.query;
  const NEWSDATA_KEY = process.env.NEWSDATA_API_KEY;

  try {
    const url = `https://newsdata.io/api/1/news?apikey=${NEWSDATA_KEY}&country=in&language=en&q=${encodeURIComponent(q)}`;
    const response = await fetch(url);
    const data = await response.json();

    const articles = data.results?.filter(a => a.title && a.image_url).map(a => ({
      title: a.title,
      description: a.description || "",
      url: a.link,
      urlToImage: a.image_url,
      publishedAt: a.pubDate,
      source: { name: a.source_id },
      content: a.content || a.description || "",
    })) || [];

    res.status(200).json({ articles });
  } catch (err) {
    res.status(500).json({ error: "Failed to search news" });
  }
}
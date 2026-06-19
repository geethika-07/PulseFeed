export default async function handler(req, res) {
  const { category = "technology" } = req.query;
  const NEWSDATA_KEY = process.env.NEWSDATA_API_KEY;

  const CATEGORY_MAP = {
    technology: "technology",
    business: "business",
    sports: "sports",
    science: "science",
    entertainment: "entertainment",
    health: "health",
  };

  try {
    const cat = CATEGORY_MAP[category] || "technology";
    const url = `https://newsdata.io/api/1/news?apikey=${NEWSDATA_KEY}&country=in&language=en&category=${cat}`;
    const response = await fetch(url);
    const data = await response.json();

    const articles = data.results?.filter(a => a.title && a.source_id === "toi").map(a => ({
      title: a.title,
      description: a.description || "",
      url: a.link,
      urlToImage: a.image_url,
      publishedAt: a.pubDate,
      source: { name: a.source_id },
      content: a.content || a.description || "",
    })) || [];

    res.status(200).json({ articles });
  } 
  catch (err) {
    res.status(500).json({ error: err.message });
  }
}
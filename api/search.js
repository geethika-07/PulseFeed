import { isRateLimited } from "./_rateLimit.js";

const TOPICS = {
  entertainment: "entertainment", celebrity: "entertainment",
  celebrities: "entertainment", bollywood: "entertainment",
  sports: "sports", business: "business",
  technology: "technology", tech: "technology",
  health: "health", medical: "health",
};

async function getNews(filter) {
  const url = `https://newsdata.io/api/1/latest?apikey=${process.env.NEWSDATA_API_KEY}&country=in&language=en&${filter}&domainurl=news18.com`;
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok || data.status === "error") {
    throw new Error(data.results?.message || `NewsData ${response.status}`);
  }
  return data.results || [];
}

export default async function handler(req, res) {
  if (isRateLimited(req, res, "search", 20)) return;

  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q) return res.status(400).json({ error: "Search term is required" });

  try {
    let results;
    if (TOPICS[q]) {
      results = await getNews(`category=${TOPICS[q]}`);
    } else {
      const term = encodeURIComponent(q);
      results = await getNews(`qInTitle=${term}`);
      if (results.length === 0) results = await getNews(`q=${term}`);
    }

    const articles = results.filter(a => a.title).map(a => ({
      title: a.title,
      description: a.description || "",
      url: a.link,
      urlToImage: a.image_url || "https://placehold.co/400x200?text=News18",
      publishedAt: a.pubDate,
      source: { name: a.source_name || "News18" },
      content: a.content || a.description || "",
    }));

    res.status(200).json({ articles });
  } catch (err) {
    console.error("Search error:", err.message);
    res.status(502).json({ error: "News service is unavailable" });
  }
}
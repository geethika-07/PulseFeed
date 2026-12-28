import { isRateLimited } from "./_rateLimit.js";

const RELATED = {
  medical: ["medical", "health", "hospital", "doctor"],
  health: ["health", "medical", "hospital", "disease"],
  covid: ["covid", "coronavirus"],
  "covid 19": ["covid", "coronavirus"],
  "covid-19": ["covid", "coronavirus"],
};

export default async function handler(req, res) {
  if (isRateLimited(req, res, "search", 20)) return;

  const q = String(req.query.q || "").trim().toLowerCase();
  if (!q) return res.status(400).json({ error: "Search term is required" });

  const terms = RELATED[q] ? RELATED[q].join(" OR ") : q;

  try {
    const url = `https://newsdata.io/api/1/latest?apikey=${process.env.NEWSDATA_API_KEY}&country=in&language=en&qInTitle=${encodeURIComponent(terms)}&domainurl=news18.com`;
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.status === "error") {
      console.error("NewsData error:", data.results?.message || response.status);
      return res.status(502).json({ error: "News service is unavailable" });
    }

    const articles = (data.results || []).filter(a => a.title).map(a => ({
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
    res.status(500).json({ error: err.message });
  }
}
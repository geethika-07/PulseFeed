import { isRateLimited } from "./_rateLimit.js";

const TOPICS = {
  entertainment: "entertainment", celebrity: "entertainment",
  celebrities: "entertainment", bollywood: "entertainment",
  sports: "sports", business: "business",
  technology: "technology", tech: "technology",
  health: "health", medical: "health",
};

const RELATED = {
  pollution: ["pollution", "air quality", "smog", "AQI"],
  covid: ["covid", "coronavirus"],
  "covid 19": ["covid", "coronavirus"],
  "covid-19": ["covid", "coronavirus"],
};

// True if every word of the term appears as a whole word
function matches(text, term) {
  return term.toLowerCase().split(/\s+/).every(word => {
    const safe = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|\\W)${safe}s?($|\\W)`, "i").test(text || "");
  });
}

// Headline matches count more than description matches
function score(article, terms) {
  if (terms.some(t => matches(article.title, t))) return 2;
  if (terms.some(t => matches(article.description, t))) return 1;
  return 0;
}

export default async function handler(req, res) {
  if (isRateLimited(req, res, "search", 20)) return;

  const q = String(req.query.q || "").trim().toLowerCase().slice(0, 60);
  if (!q) return res.status(400).json({ error: "Search term is required" });

  const terms = RELATED[q] || [q];
  const filter = TOPICS[q]
    ? `category=${TOPICS[q]}`
    : `q=${encodeURIComponent(terms.map(t => `"${t}"`).join(" OR "))}`;

  try {
    const url = `https://newsdata.io/api/1/latest?apikey=${process.env.NEWSDATA_API_KEY}&country=in&language=en&${filter}&domainurl=news18.com`;
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok || data.status === "error") {
      throw new Error(data.results?.message || `NewsData ${response.status}`);
    }

    let results = (data.results || []).filter(a => a.title);
    if (!TOPICS[q]) {
      results = results
        .map(a => ({ ...a, score: score(a, terms) }))
        .filter(a => a.score > 0)
        .sort((a, b) => b.score - a.score);
    }

    const articles = results.map(a => ({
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
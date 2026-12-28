import { isRateLimited } from "./_rateLimit.js";
export default async function handler(req, res) {

  if (isRateLimited(req, res, "news", 30)) return; 
  const { category = "technology", nextPage } = req.query;
  const NEWSDATA_KEY = process.env.NEWSDATA_API_KEY;

  const CATEGORY_MAP = {
    technology: "technology",
    business: "business",
    sports: "sports",
    entertainment: "entertainment",
    health: "health",
  };

  try {
    const cat = CATEGORY_MAP[category] || "technology";
    let url = `https://newsdata.io/api/1/latest?apikey=${NEWSDATA_KEY}&country=in&language=en&category=${cat}&domainurl=news18.com`;

    if (nextPage) url += `&page=${nextPage}`;

    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok || data.status === "error") {
  console.error("NewsData error:", data.results?.message || response.status);
  return res.status(502).json({ error: "News service is unavailable" });
  }
    const genericPatterns = [
      "Default_Image",
      "default_image",
      "agency-feeds",
      "Default_Section",
    ];

    const articles = (data.results || [])
      .filter(a => a.title)
      .map(a => {
        const isGeneric = !a.image_url || genericPatterns.some(p =>
          a.image_url?.includes(p)
        );
        return {
          title: a.title,
          description: a.description || "",
          url: a.link,
          urlToImage: isGeneric ? null : a.image_url,
          publishedAt: a.pubDate,
          source: { name: a.source_name || "News18" },
          content: a.content || a.description || "",
        };
      })
      .filter(a => a.urlToImage !== null);

    res.status(200).json({
      articles,
      nextPage: data.nextPage || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

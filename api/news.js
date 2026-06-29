export default async function handler(req, res) {
  const { category = "technology" } = req.query;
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
    const url = `https://newsdata.io/api/1/latest?apikey=${NEWSDATA_KEY}&country=in&language=en&category=${cat}&domainurl=news18.com`;
    const response = await fetch(url);
    const data = await response.json();

<<<<<<< HEAD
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
      .filter(a => a.urlToImage !== null); // 👈 only articles with real images
=======
    const articles = (data.results || []).filter(a => a.title).map(a => {
      // Filter out generic News18 category thumbnails
      const genericPatterns = [
        "agency-feeds",
        "BUSINESS_NEWS",
        "INDIA_NEWS", 
        "WORLD_NEWS",
        "SPORTS_NEWS",
        "ENTERTAINMENT",
        "HEALTH",
        "TECHNOLOGY",
      ];

      const isGeneric = !a.image_url || genericPatterns.some(p => 
        a.image_url?.toUpperCase().includes(p.toUpperCase())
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
    });
>>>>>>> parent of e4b2279 (fix: filter News18 default category thumbnails by URL pattern)

    res.status(200).json({ articles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
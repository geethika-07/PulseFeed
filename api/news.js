export default async function handler(req, res) {
  const { category = "technology" } = req.query;

  const RSS_FEEDS = {
    technology: "https://timesofindia.indiatimes.com/rssfeeds/66949542.cms",
    business: "https://timesofindia.indiatimes.com/rssfeeds/1898055.cms",
    sports: "https://timesofindia.indiatimes.com/rssfeeds/4719148.cms",
    science: "https://timesofindia.indiatimes.com/rssfeeds/-2128672765.cms",
    entertainment: "https://timesofindia.indiatimes.com/rssfeeds/1081479906.cms",
    health: "https://timesofindia.indiatimes.com/rssfeeds/3908999.cms",
  };

  const feedUrl = RSS_FEEDS[category] || "https://timesofindia.indiatimes.com/rssfeedstopstories.cms";

  try {
    const response = await fetch(feedUrl, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const text = await response.text();
    const items = [...text.matchAll(/<item>([\s\S]*?)<\/item>/g)];

    const articles = items.slice(0, 10).map(match => {
      const item = match[1];
      const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] || item.match(/<title>(.*?)<\/title>/)?.[1] || "";
      const description = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/)?.[1] || item.match(/<description>(.*?)<\/description>/)?.[1] || "";
      const link = item.match(/<link><!\[CDATA\[(.*?)\]\]><\/link>/)?.[1] || item.match(/<guid><!\[CDATA\[(.*?)\]\]><\/guid>/)?.[1] || "";
      const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";
      const image = item.match(/<enclosure[^>]+url="([^"]+)"/)?.[1] || "https://placehold.co/400x200?text=Times+of+India";
      const cleanDesc = description.replace(/<[^>]+>/g, "").trim().slice(0, 200);

      return {
        title: title.trim(),
        description: cleanDesc || "Read more on Times of India.",
        url: link.trim(),
        urlToImage: image,
        publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
        source: { name: "Times of India" },
        content: cleanDesc,
      };
    }).filter(a => a.title && a.url);

    res.status(200).json({ articles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
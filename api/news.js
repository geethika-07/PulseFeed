export default async function handler(req, res) {
  const { category = "technology" } = req.query;

  const RSS_FEEDS = {
    technology: "https://feeds.feedburner.com/ndtvtech",
    business: "https://feeds.feedburner.com/ndtvprofit-latest",
    sports: "https://feeds.feedburner.com/ndtvsports-latest",
    entertainment: "https://feeds.feedburner.com/ndtvmovies-latest",
    health: "https://feeds.feedburner.com/ndtvdoctor-latest",
    science: "https://feeds.feedburner.com/ndtvtech",
  };

  const feedUrl = RSS_FEEDS[category] || RSS_FEEDS.technology;

  try {
    const response = await fetch(feedUrl);
    const text = await response.text();

    const items = [...text.matchAll(/<item>([\s\S]*?)<\/item>/g)];
    const articles = items.slice(0, 10).map(match => {
      const item = match[1];
      const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] || item.match(/<title>(.*?)<\/title>/)?.[1] || "";
      const description = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/)?.[1] || item.match(/<description>(.*?)<\/description>/)?.[1] || "";
      const url = item.match(/<link>(.*?)<\/link>/)?.[1] || item.match(/<guid>(.*?)<\/guid>/)?.[1] || "";
      const publishedAt = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";
      const image = item.match(/<media:thumbnail[^>]+url="([^"]+)"/)?.[1] || item.match(/<enclosure[^>]+url="([^"]+)"/)?.[1] || "";

      const cleanDesc = description.replace(/<[^>]+>/g, "").slice(0, 200);

      return {
        title: title.trim(),
        description: cleanDesc,
        url: url.trim(),
        urlToImage: image,
        publishedAt: new Date(publishedAt).toISOString(),
        source: { name: "NDTV" },
        content: cleanDesc,
      };
    }).filter(a => a.title && a.url);

    res.status(200).json({ articles });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch NDTV news" });
  }
}
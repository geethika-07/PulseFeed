export default async function handler(req, res) {
  const { category = "technology" } = req.query;

  const RSS_FEEDS = {
    technology: "https://feeds.feedburner.com/NDTV-Tech",
    business: "https://feeds.feedburner.com/ndtvprofit-latest",
    sports: "https://feeds.feedburner.com/NDTV-Sports",
    entertainment: "https://feeds.feedburner.com/NDTV-Movies",
    health: "https://feeds.feedburner.com/NDTV-Health",
    science: "https://feeds.feedburner.com/NDTV-Tech",
  };

  const feedUrl = RSS_FEEDS[category] || RSS_FEEDS.technology;

  try {
    const response = await fetch(feedUrl, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    if (!response.ok) throw new Error(`RSS fetch failed: ${response.status}`);

    const text = await response.text();
    const items = [...text.matchAll(/<item>([\s\S]*?)<\/item>/g)];

    if (items.length === 0) throw new Error("No items found in RSS");

    const articles = items.slice(0, 10).map(match => {
      const item = match[1];
      const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] || item.match(/<title>(.*?)<\/title>/)?.[1] || "";
      const description = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/)?.[1] || item.match(/<description>(.*?)<\/description>/)?.[1] || "";
      const link = item.match(/<link>(.*?)<\/link>/)?.[1] || item.match(/<guid>(.*?)<\/guid>/)?.[1] || "";
      const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";
      const image = item.match(/<media:thumbnail[^>]+url="([^"]+)"/)?.[1] || item.match(/<enclosure[^>]+url="([^"]+)"/)?.[1] || "https://placehold.co/400x200?text=NDTV";
      const cleanDesc = description.replace(/<[^>]+>/g, "").slice(0, 200);

      return {
        title: title.trim(),
        description: cleanDesc,
        url: link.trim(),
        urlToImage: image,
        publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
        source: { name: "NDTV" },
        content: cleanDesc,
      };
    }).filter(a => a.title && a.url);

    res.status(200).json({ articles });
  } catch (err) {
    // Fallback to GNews if RSS fails
    const GNEWS_KEY = process.env.GNEWS_API_KEY;
    const fallback = await fetch(`https://gnews.io/api/v4/top-headlines?category=${category}&lang=en&country=in&max=10&apikey=${GNEWS_KEY}`);
    const data = await fallback.json();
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
  }
}
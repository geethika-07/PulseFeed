function parseRss(xmlText) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xmlText)) !== null) {
    const itemContent = match[1];
    
    // Title
    const titleMatch = itemContent.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/) || itemContent.match(/<title>([\s\S]*?)<\/title>/);
    const title = titleMatch ? titleMatch[1].trim() : "";
    
    // Link
    const linkMatch = itemContent.match(/<link><!\[CDATA\[([\s\S]*?)\]\]><\/link>/) || itemContent.match(/<link>([\s\S]*?)<\/link>/);
    const url = linkMatch ? linkMatch[1].trim() : "";
    
    // PubDate
    const pubDateMatch = itemContent.match(/<pubDate><!\[CDATA\[([\s\S]*?)\]\]><\/pubDate>/) || itemContent.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const publishedAt = pubDateMatch ? new Date(pubDateMatch[1].trim()).toISOString() : new Date().toISOString();
    
    // Description / Content
    const descMatch = itemContent.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/) || itemContent.match(/<description>([\s\S]*?)<\/description>/);
    const description = descMatch ? descMatch[1].trim() : "";
    
    // Content encoded
    const contentMatch = itemContent.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/) || itemContent.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/);
    const content = contentMatch ? contentMatch[1].trim() : description;
    
    // Image URL from media:content or standard img src inside description
    let urlToImage = "";
    const mediaContentMatch = itemContent.match(/<media:content[^>]+url=["']([^"']+)["']/);
    if (mediaContentMatch) {
      urlToImage = mediaContentMatch[1];
    } else {
      const imgMatch = description.match(/<img[^>]+src=["']([^"']+)["']/);
      if (imgMatch) {
        urlToImage = imgMatch[1];
      }
    }
    
    // Fallback image source if missing
    if (!urlToImage) {
      urlToImage = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=600&auto=format&fit=crop";
    }
    
    // Source name detection
    let sourceName = "NDTV";
    if (url.includes("sports.ndtv.com")) {
      sourceName = "NDTV Sports";
    } else if (url.includes("gadgets360.com") || url.includes("gadgets.ndtv.com")) {
      sourceName = "Gadgets 360";
    } else if (url.includes("profit.ndtv.com")) {
      sourceName = "NDTV Profit";
    } else if (url.includes("movies.ndtv.com")) {
      sourceName = "NDTV Movies";
    }
    
    // Clean strings (remove CDATA blocks and strip HTML tags)
    const cleanStr = (str) => {
      if (!str) return "";
      return str
        .replace(/<!\[CDATA\[|\]\]>/g, "")
        .replace(/<[^>]*>/g, "")
        .trim();
    };
    
    items.push({
      title: cleanStr(title),
      url: cleanStr(url),
      urlToImage,
      publishedAt,
      description: cleanStr(description),
      content: cleanStr(content),
      source: { name: sourceName }
    });
  }
  return items;
}

const FEED_URLS = [
  "https://feeds.feedburner.com/ndtvnews-latest",
  "https://feeds.feedburner.com/ndtvprofit-latest",
  "https://feeds.feedburner.com/ndtvsports-latest",
  "https://feeds.feedburner.com/ndtvmovies-latest",
  "https://feeds.feedburner.com/gadgets360-latest"
];

export default async function handler(req, res) {
  const { q = "", pageSize = 12 } = req.query;

  try {
    // Fetch all feeds concurrently, wrapping each in a try-catch to ensure partial success works
    const feedPromises = FEED_URLS.map(async (url) => {
      try {
        const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
        if (!response.ok) return [];
        const xml = await response.text();
        return parseRss(xml);
      } catch (err) {
        console.error(`Failed to fetch feed ${url}:`, err);
        return [];
      }
    });

    const results = await Promise.all(feedPromises);
    
    // Flatten list
    let allArticles = results.flat();

    // Deduplicate by URL
    const seenUrls = new Set();
    allArticles = allArticles.filter(art => {
      if (!art.url || seenUrls.has(art.url)) return false;
      seenUrls.add(art.url);
      return true;
    });

    // Apply search query filter (in-memory case-insensitive keyword match on title/description)
    if (q.trim()) {
      const queryWords = q.toLowerCase().split(/\s+/).filter(Boolean);
      allArticles = allArticles.filter(art => {
        const titleAndDesc = `${art.title} ${art.description}`.toLowerCase();
        return queryWords.every(word => titleAndDesc.includes(word));
      });
    }

    // Sort by publication date (newest first)
    allArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    // Limit output results
    const limit = parseInt(pageSize, 10);
    const paginatedArticles = allArticles.slice(0, limit);

    res.status(200).json({ articles: paginatedArticles });
  } catch (err) {
    console.error("RSS Search error:", err);
    res.status(500).json({ error: "Failed to search news" });
  }
}
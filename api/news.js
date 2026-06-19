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
    
    // Content encoded (often longer text)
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

const CATEGORY_FEEDS = {
  technology: "https://feeds.feedburner.com/gadgets360-latest",
  entertainment: "https://feeds.feedburner.com/ndtvmovies-latest",
  sports: "https://feeds.feedburner.com/ndtvsports-latest",
  business: "https://feeds.feedburner.com/ndtvprofit-latest",
  science: "https://feeds.feedburner.com/ndtvnews-latest",
  health: "https://feeds.feedburner.com/ndtvnews-latest",
  general: "https://feeds.feedburner.com/ndtvnews-latest"
};

const SCIENCE_KEYWORDS = [
  "science", "space", "nasa", "planet", "planets", "discovery", "researchers", "study", 
  "findings", "research", "alien", "telescope", "moon", "mars", "asteroid", "biology", 
  "physics", "chemistry", "quantum", "dinosaur", "fossil"
];

const HEALTH_KEYWORDS = [
  "health", "medical", "doctor", "doctors", "cancer", "virus", "vaccine", "wellness", 
  "patient", "patients", "heart", "brain", "disease", "diet", "lifestyle", "infection",
  "study", "hospital", "nutrition", "workout", "sleep"
];

export default async function handler(req, res) {
  const { category = "technology", pageSize = 12, page = 1 } = req.query;
  const feedUrl = CATEGORY_FEEDS[category.toLowerCase()] || CATEGORY_FEEDS.general;

  try {
    const response = await fetch(feedUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
    const xml = await response.text();
    let articles = parseRss(xml);

    // Apply specific in-memory categorization/filtering for science and health
    if (category.toLowerCase() === "science") {
      const filtered = articles.filter(art => {
        const text = `${art.title} ${art.description}`.toLowerCase();
        return SCIENCE_KEYWORDS.some(kw => text.includes(kw));
      });
      // Fallback: If filtered science news is sparse, append unfiltered articles
      if (filtered.length < 5) {
        const remaining = articles.filter(art => !filtered.some(f => f.url === art.url));
        articles = [...filtered, ...remaining];
      } else {
        articles = filtered;
      }
    } else if (category.toLowerCase() === "health") {
      const filtered = articles.filter(art => {
        const text = `${art.title} ${art.description}`.toLowerCase();
        return HEALTH_KEYWORDS.some(kw => text.includes(kw));
      });
      // Fallback: If filtered health news is sparse, append unfiltered articles
      if (filtered.length < 5) {
        const remaining = articles.filter(art => !filtered.some(f => f.url === art.url));
        articles = [...filtered, ...remaining];
      } else {
        articles = filtered;
      }
    }

    // Filter out articles without titles or valid links
    articles = articles.filter(art => art.title && art.url);

    // Implement serverless pagination
    const limit = parseInt(pageSize, 10);
    const offset = (parseInt(page, 10) - 1) * limit;
    const paginatedArticles = articles.slice(offset, offset + limit);

    res.status(200).json({ articles: paginatedArticles });
  } catch (err) {
    console.error("RSS news fetch error:", err);
    res.status(500).json({ error: "Failed to fetch news" });
  }
}
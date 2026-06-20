export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, description, content, url } = req.body;
  const GROQ_KEY = process.env.GROQ_API_KEY;

  console.log("Summarize called:", { title, description: description?.slice(0,50), content: content?.slice(0,50) });
  console.log("GROQ_KEY present:", !!GROQ_KEY);

  if (!GROQ_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY not set" });
  }

  // ── Jina full article fetcher ──
  async function fetchFullArticle(articleUrl) {
    try {
      console.log("Fetching full article via Jina:", articleUrl);
      const res = await fetch(`https://r.jina.ai/${articleUrl}`, {
        headers: { "Accept": "text/plain" },
      });
      if (!res.ok) return null;
      const text = await res.text();
      const cleaned = text.replace(/\s+/g, " ").trim();
      console.log("Jina fetched chars:", cleaned.length);
      return cleaned.length > 200 ? cleaned.slice(0, 4000) : null;
    } catch (err) {
      console.error("Jina fetch error:", err.message);
      return null;
    }
  }

  // ── Fallback chain ──
  let articleText = null;

  // 1. Try Jina full article
  if (url) {
    articleText = await fetchFullArticle(url);
  }

  // 2. Fall back to NewsData content
  if (!articleText && content && content.length > 200) {
    console.log("Falling back to content field");
    articleText = content.slice(0, 4000);
  }

  // 3. Fall back to description
  if (!articleText && description) {
    console.log("Falling back to description");
    articleText = description;
  }

  // 4. Last resort — title only
  if (!articleText) {
    console.log("Falling back to title only");
    articleText = title;
  }

  console.log("Final articleText length:", articleText.length);

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        max_tokens: 2048,
        messages: [
          {
            role: "user",
            content: `You are a professional news analyst. Based strictly only on the information provided below, write the best possible summary you can. If there is enough content, write 4-5 detailed paragraphs (300-400 words) covering background, main event, key details, implications and conclusion. If the content is limited, write 2-3 solid paragraphs using only what is available. Never invent, assume, or add facts not present in the provided text. Write in clear journalistic style, no headings or bullet points.

Title: ${title}
Description: ${description}
Content: ${articleText}

Write only the paragraphs.`,
          },
        ],
      }),
    });

    const data = await response.json();
    console.log("Groq response:", JSON.stringify(data).slice(0, 200));

    if (!response.ok) {
      return res.status(500).json({ error: data.error?.message || "Groq API error" });
    }

    const summary = data.choices?.[0]?.message?.content || "Summary unavailable.";
    res.status(200).json({ summary });
  } catch (err) {
    console.error("Summarize error:", err);
    res.status(500).json({ error: err.message });
  }
}
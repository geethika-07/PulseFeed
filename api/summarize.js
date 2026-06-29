import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Initialize Firebase Admin only once
if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
  });
}

const db = getFirestore();

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, description, content, url } = req.body;
  const GROQ_KEY = process.env.GROQ_API_KEY;

  if (!GROQ_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY not set" });
  }

  // ── Create cache key from article URL ──
  const cacheKey = url ? url.replace(/[^a-zA-Z0-9]/g, "_").slice(0, 500) : null;

  // ── Check Firestore cache first ──
  if (cacheKey) {
    try {
      const cached = await db.collection("summaries").doc(cacheKey).get();
      if (cached.exists) {
        console.log("Cache HIT for:", url);
        return res.status(200).json({ summary: cached.data().summary, cached: true });
      }
      console.log("Cache MISS for:", url);
    } catch (err) {
      console.error("Cache read error:", err.message);
    }
  }

  // ── Fetch full article via Jina ──
  async function fetchFullArticle(articleUrl) {
    try {
      const r = await fetch(`https://r.jina.ai/${articleUrl}`, {
        headers: { Accept: "text/plain" },
      });
      if (!r.ok) return null;
      const text = await r.text();
      const cleaned = text.replace(/\s+/g, " ").trim();
      return cleaned.length > 200 ? cleaned.slice(0, 4000) : null;
    } catch (err) {
      console.error("Jina fetch error:", err.message);
      return null;
    }
  }

  // ── Fallback chain ──
  let articleText = null;
  if (url) articleText = await fetchFullArticle(url);
  if (!articleText && content && content.length > 200) articleText = content.slice(0, 4000);
  if (!articleText && description) articleText = description;
  if (!articleText) articleText = title;

  // ── Call Groq ──
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_KEY}`,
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

    if (!response.ok) {
      return res.status(500).json({ error: data.error?.message || "Groq API error" });
    }

    const summary = data.choices?.[0]?.message?.content || "Summary unavailable.";

    // ── Save to Firestore cache ──
    if (cacheKey) {
      try {
        await db.collection("summaries").doc(cacheKey).set({
          summary,
          url,
          title,
          createdAt: new Date().toISOString(),
        });
        console.log("Cached summary for:", url);
      } catch (err) {
        console.error("Cache write error:", err.message);
      }
    }

    res.status(200).json({ summary, cached: false });
  } catch (err) {
    console.error("Summarize error:", err);
    res.status(500).json({ error: err.message });
  }
}
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, description, content } = req.body;
  const GROQ_KEY = process.env.GROQ_API_KEY;

  // 🔍 Debug: log what's arriving
  console.log("Summarize called:", { title, description: description?.slice(0,50), content: content?.slice(0,50) });
  console.log("GROQ_KEY present:", !!GROQ_KEY);

  if (!GROQ_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY not set" });
  }

  // Use description as fallback if content is missing/truncated
  const articleText = content && content.length > 100 
    ? content 
    : description || title;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        max_tokens: 1024,
        messages: [{
          role: "user",
          content: `Summarize this news article in 5 clear bullet points. Be concise and factual.

Title: ${title}
Description: ${description}
Content: ${articleText}

Return only the 5 bullet points, nothing else.`
        }]
      })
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
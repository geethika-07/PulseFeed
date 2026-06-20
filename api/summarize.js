export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, description, content } = req.body;
  const GROQ_KEY = process.env.GROQ_API_KEY;

  console.log("Summarize called:", { title, description: description?.slice(0,50), content: content?.slice(0,50) });
  console.log("GROQ_KEY present:", !!GROQ_KEY);

  if (!GROQ_KEY) {
    return res.status(500).json({ error: "GROQ_API_KEY not set" });
  }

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
        max_tokens: 2048,
        messages: [{
          role: "user",
          content: `You are a professional news analyst. Write a detailed, well-structured summary of the following news article in 4-5 full paragraphs. Each paragraph should cover a different aspect: background context, main event, key details, implications, and conclusion. Write in a clear, journalistic style. Aim for around 300-400 words.

Title: ${title}
Description: ${description}
Content: ${articleText}

Write only the paragraphs, no headings or bullet points.`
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
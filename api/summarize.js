export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, description, content } = req.body;
  const GROQ_KEY = process.env.GROQ_API_KEY;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        max_tokens: 1024,
        messages: [{
          role: "user",
          content: `Summarize this news article in 5 clear bullet points. Be concise and factual.

Title: ${title}
Description: ${description}
Content: ${content}

Return only the 5 bullet points, nothing else.`
        }]
      })
    });
    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content || "Summary unavailable.";
    res.status(200).json({ summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
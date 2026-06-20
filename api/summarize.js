export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, description, content } = req.body;
  const CLAUDE_KEY = process.env.ANTHROPIC_API_KEY;

  console.log("ANTHROPIC_API_KEY exists:", !!CLAUDE_KEY);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": CLAUDE_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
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
    console.log("Claude response:", JSON.stringify(data)); // ← logs full response
    const summary = data.content?.[0]?.text || "Summary unavailable.";
    res.status(200).json({ summary });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: err.message });
  }
}
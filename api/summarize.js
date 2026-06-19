export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { title, description, content } = req.body;
  const GEMINI_KEY = process.env.GEMINI_API_KEY;

  const prompt = `Summarize this news article in 5 clear bullet points. Be concise and factual.

Title: ${title}
Description: ${description}
Content: ${content}

Return only the 5 bullet points, nothing else.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );
    const data = await response.json();
    const summary = data.candidates?.[0]?.content?.parts?.[0]?.text || "Summary unavailable.";
    res.status(200).json({ summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
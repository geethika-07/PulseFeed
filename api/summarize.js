export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { title, description, content } = req.body;
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  const prompt = `Summarize this news article in 2-3 crisp sentences. No filler phrases.

Title: ${title}
Description: ${description || ""}
Content: ${content || ""}

Summary:`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 150, temperature: 0.4 },
        }),
      }
    );
    const data = await response.json();
    const summary = data.candidates?.[0]?.content?.parts?.[0]?.text || description;
    res.status(200).json({ summary });
  } catch (err) {
    res.status(500).json({ error: "Failed to summarize" });
  }
}

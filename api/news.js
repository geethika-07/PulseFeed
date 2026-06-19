export default async function handler(req, res) {
  const { category = "technology" } = req.query;
  const NEWSDATA_KEY = process.env.NEWSDATA_API_KEY;

  const CATEGORY_MAP = {
    technology: "technology",
    business: "business",
    sports: "sports",
    science: "science",
    entertainment: "entertainment",
    health: "health",
  };

  try {
    const cat = CATEGORY_MAP[category] || "technology";
    const url = `https://newsdata.io/api/1/latest?apikey=${NEWSDATA_KEY}&country=in&language=en&category=${cat}&domainurl=news18.com`;
    const response = await fetch(url);
    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
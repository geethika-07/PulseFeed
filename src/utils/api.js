import axios from "axios";

const CATEGORIES = ["business", "technology", "science", "sports", "entertainment", "health"];

const CATEGORY_COLORS = {
  business: "bg-amber-100 text-amber-700",
  technology: "bg-blue-100 text-blue-700",
  science: "bg-emerald-100 text-emerald-700",
  sports: "bg-orange-100 text-orange-700",
  entertainment: "bg-purple-100 text-purple-700",
  health: "bg-rose-100 text-rose-700",
  general: "bg-ink-100 text-ink-600",
};

export { CATEGORIES, CATEGORY_COLORS };

export async function fetchNews(category = "technology", pageSize = 12, page = 1) {
  try {
    const res = await axios.get(`/api/news?category=${category}&pageSize=${pageSize}&page=${page}`);
    return res.data.articles || [];
  } catch (err) {
    console.error("NewsAPI error:", err);
    return [];
  }
}

export async function searchNews(query, pageSize = 12) {
  try {
    const res = await axios.get(`/api/search?q=${encodeURIComponent(query)}&pageSize=${pageSize}`);
    return res.data.articles || [];
  } catch (err) {
    console.error("Search error:", err);
    return [];
  }
}

export async function summarizeArticle(title, description, content) {
  try {
    const res = await axios.post("/api/summarize", { title, description, content });
    return res.data.summary || description;
  } catch (err) {
    console.error("Gemini error:", err);
    return description || "Summary unavailable.";
  }
}

export function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
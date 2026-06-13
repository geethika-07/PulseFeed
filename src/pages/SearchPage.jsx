import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import NewsCard from "../components/news/NewsCard";
import SkeletonCard from "../components/ui/SkeletonCard";
import { searchNews } from "../utils/api";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState(query);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    searchNews(query, 12).then((data) => {
      setArticles(data);
      setLoading(false);
    });
    setInput(query);
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (input.trim()) navigate(`/search?q=${encodeURIComponent(input.trim())}`);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 max-w-xl">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search articles…"
            className="flex-1 px-4 py-2.5 border border-ink-200 rounded-xl text-sm focus:outline-none focus:border-signal"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-signal text-white rounded-xl text-sm font-semibold hover:bg-signal-dark transition-colors"
          >
            Search
          </button>
        </form>
        {!loading && (
          <p className="text-sm text-ink-500 mt-3">
            {articles.length > 0
              ? `${articles.length} results for "${query}"`
              : `No results for "${query}"`}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : articles.map((article, i) => (
              <NewsCard key={i} article={article} category="general" />
            ))}
      </div>

      {!loading && articles.length === 0 && (
        <div className="text-center py-20 text-ink-400">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-lg font-medium">No articles found</p>
          <p className="text-sm mt-1">Try different keywords</p>
        </div>
      )}
    </main>
  );
}

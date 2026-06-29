import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import NewsCard from "../components/news/NewsCard";
import HeroCard from "../components/news/HeroCard";
import SkeletonCard from "../components/ui/SkeletonCard";
import { fetchNews, CATEGORIES } from "../utils/api";

const CATEGORY_ICONS = {
  business: "💼",
  technology: "💻",
  science: "🔬",
  sports: "⚡",
  entertainment: "🎬",
  health: "❤",
};

export default function HomePage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // NEW ✅
    fetchNews("technology").then(({ articles: data }) => {
      setArticles(data);
      setLoading(false);
    });
  }, []);

  const hero = articles[0];
  const grid = articles.slice(1);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Hero */}
      <section className="mb-8">
        {loading ? (
          <div className="shimmer rounded-2xl aspect-[21/9] sm:aspect-[3/1] bg-ink-200" />
        ) : hero ? (
          <HeroCard article={hero} category="technology" />
        ) : null}
      </section>

      {/* Category shortcuts */}
      <section className="mb-8">
        <h2 className="font-display font-bold text-ink-900 text-lg mb-4">Browse by topic</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/${cat}`}
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border border-ink-100 hover:border-signal/40 hover:shadow-sm hover:bg-signal/5 transition-all group"
            >
              <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
              <span className="text-xs font-semibold capitalize text-ink-500 group-hover:text-signal transition-colors">
                {cat}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest tech articles */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-ink-900 text-lg">
            Latest in Technology
          </h2>
          <Link to="/technology" className="text-sm text-signal hover:underline font-medium">
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : grid.map((article, i) => (
                <NewsCard key={i} article={article} category="technology" />
              ))}
        </div>
      </section>
    </main>
  );
}
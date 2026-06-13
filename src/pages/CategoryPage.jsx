import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import NewsCard from "../components/news/NewsCard";
import HeroCard from "../components/news/HeroCard";
import SkeletonCard from "../components/ui/SkeletonCard";
import { fetchNews } from "../utils/api";

const CATEGORY_DESCRIPTIONS = {
  business: "Markets, economy, policy, and innovation updates.",
  technology: "The latest in tech, AI, software, and gadgets.",
  science: "Discoveries, research, and breakthroughs.",
  sports: "Scores, highlights, and sports news worldwide.",
  entertainment: "Movies, music, TV, and celebrity updates.",
  health: "Wellness, medicine, and healthcare news.",
};

export default function CategoryPage() {
  const { category } = useParams();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadArticles = useCallback(async (pageNum = 1, append = false) => {
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);

    const data = await fetchNews(category, 9, pageNum);
    setArticles((prev) => append ? [...prev, ...data] : data);
    setLoading(false);
    setLoadingMore(false);
  }, [category]);

  useEffect(() => {
    setPage(1);
    setArticles([]);
    loadArticles(1, false);
  }, [category, loadArticles]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    loadArticles(next, true);
  };

  const hero = articles[0];
  const grid = articles.slice(1);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-black text-3xl text-ink-900 capitalize">{category}</h1>
        <p className="text-ink-500 mt-1">{CATEGORY_DESCRIPTIONS[category] || "The latest news."}</p>
      </div>

      {/* Hero */}
      <section className="mb-8">
        {loading ? (
          <div className="shimmer rounded-2xl aspect-[21/9] sm:aspect-[3/1] bg-ink-200" />
        ) : hero ? (
          <HeroCard article={hero} category={category} />
        ) : null}
      </section>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : grid.map((article, i) => (
              <NewsCard key={i} article={article} category={category} />
            ))}
      </div>

      {/* Load more */}
      {!loading && articles.length > 0 && (
        <div className="flex justify-center mt-10">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="px-6 py-2.5 bg-white border border-ink-200 text-ink-700 rounded-xl text-sm font-semibold hover:border-signal hover:text-signal transition-colors disabled:opacity-50"
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </main>
  );
}

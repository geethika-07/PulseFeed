import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getBookmarks } from "../utils/bookmarks";
import NewsCard from "../components/news/NewsCard";
import SkeletonCard from "../components/ui/SkeletonCard";

export default function BookmarksPage() {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!user) return;
    setLoading(true);
    getBookmarks(user.uid).then((data) => {
      setArticles(data);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [user]);

  if (!user) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-4xl mb-4">🔖</p>
        <h1 className="font-display font-bold text-2xl text-ink-900 mb-2">Save articles to read later</h1>
        <p className="text-ink-500 mb-6">Sign in to bookmark articles and access them from any device.</p>
        <Link to="/" className="px-5 py-2.5 bg-signal text-white rounded-xl text-sm font-semibold hover:bg-signal-dark transition-colors">
          Go home
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-black text-3xl text-ink-900">Bookmarks</h1>
          <p className="text-ink-500 mt-1">
            {loading ? "Loading…" : `${articles.length} saved article${articles.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        {user && (
          <div className="flex items-center gap-2 text-sm text-ink-500">
            <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full" />
            {user.displayName?.split(" ")[0]}
          </div>
        )}
      </div>

      {!loading && articles.length === 0 ? (
        <div className="text-center py-20 text-ink-400">
          <p className="text-4xl mb-4">📭</p>
          <p className="text-lg font-medium">No bookmarks yet</p>
          <p className="text-sm mt-1">Hit the bookmark icon on any article to save it here.</p>
          <Link to="/" className="inline-block mt-6 text-signal text-sm font-medium hover:underline">
            Browse articles →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
            : articles.map((article, i) => (
                <NewsCard
                  key={i}
                  article={article}
                  category={article.category || "general"}
                  isBookmarked={true}
                  onBookmarkChange={load}
                />
              ))}
        </div>
      )}
    </main>
  );
}

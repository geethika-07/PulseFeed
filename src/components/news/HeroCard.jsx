import { useState } from "react";
import { timeAgo, CATEGORY_COLORS } from "../../utils/api";
import { summarizeArticle } from "../../utils/api";

export default function HeroCard({ article, category }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const colorClass = CATEGORY_COLORS[category] || CATEGORY_COLORS.general;

  const handleSummarize = async () => {
    if (summary) { setSummary(null); return; }
    setLoading(true);
    const s = await summarizeArticle(article.title, article.description, article.content, article.url);
    setSummary(s);
    setLoading(false);
  };

  if (!article) return null;

  return (
    <a
      href={article.url}
      
      className="group block relative rounded-2xl overflow-hidden bg-ink-900 aspect-[21/9] sm:aspect-[3/1]"
    >
      {article.urlToImage && (
        <img
          src={article.urlToImage}
          alt={article.title}
          className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-50 group-hover:scale-105 transition-all duration-500"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
        <span className={`category-pill ${colorClass} mb-3 inline-block`}>{category}</span>
        <h1 className="font-display font-bold text-white text-xl sm:text-3xl leading-tight max-w-2xl line-clamp-2 mb-2">
          {article.title}
        </h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-ink-300">{article.source?.name}</span>
          <span className="text-ink-500">·</span>
          <span className="text-sm text-ink-300">{timeAgo(article.publishedAt)}</span>
          <button
            onClick={(e) => { e.preventDefault(); handleSummarize(); }}
            className="flex items-center gap-1.5 text-xs font-semibold text-pulse bg-pulse/20 border border-pulse/30 hover:bg-pulse/30 px-2.5 py-1 rounded-full transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            {loading ? "…" : summary ? "Hide" : "AI Summary"}
          </button>
        </div>
        {summary && (
          <div
            className="mt-3 max-w-xl bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-3 animate-slide-up"
            onClick={(e) => e.preventDefault()}
          >
            <p className="text-sm text-white/90 leading-relaxed">{summary}</p>
          </div>
        )}
      </div>
    </a>
  );
}

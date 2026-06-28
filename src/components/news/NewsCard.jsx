import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { addBookmark, removeBookmark } from "../../utils/bookmarks";
import { summarizeArticle, timeAgo, CATEGORY_COLORS } from "../../utils/api";
import { downloadArticlePDF } from "../../utils/downloadPDF";

export default function NewsCard({ article, category = "general", isBookmarked = false, onBookmarkChange }) {
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const colorClass = CATEGORY_COLORS[category] || CATEGORY_COLORS.general;

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { alert("Sign in to save bookmarks"); return; }
    setBookmarkLoading(true);
    try {
      if (bookmarked) {
        await removeBookmark(user.uid, article);
        setBookmarked(false);
      } else {
        await addBookmark(user.uid, { ...article, category });
        setBookmarked(true);
      }
      onBookmarkChange?.();
    } catch (err) {
      console.error(err);
    }
    setBookmarkLoading(false);
  };

  const handleSummarize = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (summary) { setSummary(null); return; }
    setLoadingSummary(true);
    const s = await summarizeArticle(article.title, article.description, article.content, article.url);
    setSummary(s);
    setLoadingSummary(false);
  };

  const handleDownloadPDF = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setPdfLoading(true);
    await downloadArticlePDF(article);
    setPdfLoading(false);
  };

  return (
    <article className="group bg-white rounded-xl overflow-hidden border border-ink-100 hover:border-ink-200 hover:shadow-md transition-all duration-200 flex flex-col animate-fade-in">

      {/* Image */}
      <a href={article.url} target="_blank" rel="noopener noreferrer" className="block relative overflow-hidden aspect-[16/9] bg-ink-100 shrink-0">
        {article.urlToImage ? (
          <img
            src={article.urlToImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-ink-50 to-ink-100 text-ink-300">
            <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 12h6" />
            </svg>
            <span className="text-xs font-medium text-ink-400">News18</span>
          </div>
        )}
        <span className={`absolute top-2 left-2 category-pill ${colorClass} backdrop-blur-sm`}>
          {category}
        </span>
      </a>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">

        {/* Meta */}
        <div className="flex items-center gap-2 text-xs text-ink-400 mb-2">
          <span className="font-medium truncate max-w-[120px]">{article.source?.name}</span>
          <span>·</span>
          <span>{timeAgo(article.publishedAt)}</span>
        </div>

        {/* Title */}
        <a href={article.url} target="_blank" rel="noopener noreferrer">
          <h2 className="font-display font-semibold text-ink-900 text-base leading-snug line-clamp-2 hover:text-signal transition-colors mb-2">
            {article.title}
          </h2>
        </a>

        {/* AI Summary or Description */}
        <div className="flex-1">
          {loadingSummary ? (
            <div className="space-y-2">
              <div className="shimmer h-3 rounded w-full" />
              <div className="shimmer h-3 rounded w-4/5" />
              <div className="shimmer h-3 rounded w-3/5" />
            </div>
          ) : summary ? (
            <div className="bg-pulse/5 border border-pulse/20 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-pulse" />
                <span className="text-xs font-semibold text-pulse uppercase tracking-wider">AI Summary</span>
              </div>
              <p className="text-sm text-ink-600 leading-relaxed">{summary}</p>
            </div>
          ) : (
            <p className="text-sm text-ink-500 line-clamp-2 leading-relaxed">
              {article.description || "No description available."}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-ink-50">

          {/* Left — AI Summary + PDF */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleSummarize}
              className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors ${
                summary
                  ? "text-pulse bg-pulse/10 hover:bg-pulse/20"
                  : "text-ink-500 hover:text-ink-900 hover:bg-ink-50"
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              {loadingSummary ? "Summarizing..." : summary ? "Hide summary" : "AI Summary"}
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={pdfLoading}
              className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-ink-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors disabled:opacity-50"
              title="Download AI summary as PDF"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
              {pdfLoading ? "Generating..." : "PDF"}
            </button>
          </div>

          {/* Right — Read + Bookmark */}
          <div className="flex items-center gap-1">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-ink-400 hover:text-signal px-2 py-1.5 rounded-lg hover:bg-ink-50 transition-colors"
            >
              Read →
            </a>
            <button
              onClick={handleBookmark}
              disabled={bookmarkLoading}
              className={`p-1.5 rounded-lg transition-colors ${
                bookmarked ? "text-signal bg-signal/10" : "text-ink-400 hover:text-signal hover:bg-signal/5"
              }`}
              title={bookmarked ? "Remove bookmark" : "Save article"}
            >
              <svg className="w-4 h-4" fill={bookmarked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </button>
          </div>

        </div>
      </div>
    </article>
  );
}
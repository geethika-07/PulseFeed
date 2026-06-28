import { Link } from "react-router-dom";
import { CATEGORIES } from "../../utils/api";

export default function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-signal" />
              <span className="font-display font-black text-lg text-ink-900">
                Pulse<span className="text-signal">Feed</span>
              </span>
            </div>
            <p className="text-xs text-ink-400">AI-summarized news, delivered fresh.</p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            {CATEGORIES.map((cat) => (
              <Link key={cat} to={`/${cat}`} className="text-sm capitalize text-ink-500 hover:text-signal transition-colors">
                {cat}
              </Link>
            ))}
          </nav>
        </div>
        <div className="border-t border-ink-100 mt-8 pt-5 text-xs text-ink-400 flex flex-col sm:flex-row justify-between gap-2">
          <span>News powered by NewsData.io · Summaries by Groq AI (LLaMA 3.1)</span>
          <span>© {new Date().getFullYear()} PulseFeed</span>
        </div>
      </div>
    </footer>
  );
}
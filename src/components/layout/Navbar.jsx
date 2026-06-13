import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { CATEGORIES } from "../../utils/api";

export default function Navbar({ onSearch }) {
  const { user, signInWithGoogle, logout } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery("");
    }
  };

  const activeCategory = location.pathname.split("/")[1] || "home";

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-ink-100 shadow-sm">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1.5 shrink-0">
            <span className="w-2 h-2 rounded-full bg-signal animate-pulse" />
            <span className="font-display font-black text-xl tracking-tight text-ink-900">
              Pulse<span className="text-signal">Feed</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5">
            <Link
              to="/"
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                activeCategory === "home"
                  ? "text-signal bg-signal/5"
                  : "text-ink-500 hover:text-ink-900"
              }`}
            >
              Home
            </Link>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/${cat}`}
                className={`px-3 py-1.5 text-sm font-medium rounded-md capitalize transition-colors ${
                  activeCategory === cat
                    ? "text-signal bg-signal/5"
                    : "text-ink-500 hover:text-ink-900"
                }`}
              >
                {cat}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            {searchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center">
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search news…"
                  className="w-48 sm:w-64 px-3 py-1.5 text-sm border border-ink-200 rounded-lg focus:outline-none focus:border-signal"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="ml-1 p-1.5 text-ink-400 hover:text-ink-700"
                >
                  ✕
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-ink-500 hover:text-ink-900 transition-colors"
                aria-label="Search"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/bookmarks"
                  className="hidden sm:flex p-2 text-ink-500 hover:text-signal transition-colors"
                  title="Bookmarks"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                </Link>
                <button
                  onClick={logout}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-ink-600 border border-ink-200 rounded-lg hover:border-ink-400 transition-colors"
                >
                  <img src={user.photoURL} alt="" className="w-4 h-4 rounded-full" />
                  Sign out
                </button>
                <button
                  className="sm:hidden p-2 text-ink-500"
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-white bg-signal rounded-lg hover:bg-signal-dark transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Sign in
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-ink-100 px-4 py-3 flex flex-col gap-1 bg-white animate-slide-up">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/${cat}`}
              className="px-3 py-2 text-sm font-medium capitalize text-ink-600 hover:text-signal"
              onClick={() => setMenuOpen(false)}
            >
              {cat}
            </Link>
          ))}
          <Link to="/bookmarks" className="px-3 py-2 text-sm font-medium text-ink-600 hover:text-signal" onClick={() => setMenuOpen(false)}>
            Bookmarks
          </Link>
          {user && (
            <button onClick={() => { logout(); setMenuOpen(false); }} className="text-left px-3 py-2 text-sm text-signal">
              Sign out
            </button>
          )}
        </div>
      )}
    </header>
  );
}

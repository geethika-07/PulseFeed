# PulseFeed — AI News Platform

A full-stack AI-powered news aggregation platform that delivers real-time news with intelligent summarization, PDF reports, and personalized bookmarking.

🔗 **Live Demo:** [https://pulse-feed-sable.vercel.app](https://pulse-feed-sable.vercel.app)

![Tech Stack](https://img.shields.io/badge/React-19-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple) ![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-orange) ![Groq](https://img.shields.io/badge/AI-Groq%20LLaMA%203.1-green) ![Vercel](https://img.shields.io/badge/Deployed-Vercel-black)

---

## Overview

PulseFeed aggregates live news from News18 across five categories — Business, Technology, Sports, Entertainment, and Health — and uses AI to generate concise summaries and detailed reports for each article. Users can read quick inline summaries, download AI-generated PDF reports, bookmark articles, and search across the platform, all backed by Firebase authentication and a serverless backend.

---

## Features

- 📰 **Real-time news feed** across 5 categories, powered by NewsData.io
- 🤖 **AI summarization** using Groq's LLaMA 3.1 model — short inline summaries and detailed multi-paragraph reports
- 📄 **PDF generation** — download a professionally formatted AI summary report for any article
- 🔍 **Full article extraction** via Jina AI Reader for higher-quality summaries
- ⚡ **Firestore caching** — previously summarized articles load instantly without re-calling the AI model
- 🔐 **Google OAuth authentication** via Firebase
- 🔖 **Bookmarking** — save articles to your account, persisted in Firestore
- 🔎 **Search** across all news categories
- 🛡️ **Rate limiting** on all API routes to prevent abuse
- 🧯 **Error boundaries** for graceful failure handling
- 📱 **Fully responsive** design for mobile and desktop

---

## Tech Stack

**Frontend**
- React 19 + Vite
- React Router
- Tailwind CSS

**Backend**
- Vercel Serverless Functions (Node.js)
- Firebase Admin SDK

**AI / Data**
- Groq API (LLaMA 3.1 8B Instant) — summarization
- Jina AI Reader — full article text extraction
- NewsData.io — news source

**Database & Auth**
- Firebase Authentication (Google OAuth)
- Firebase Firestore (bookmarks + summary cache)

**Deployment**
- Vercel (CI/CD via GitHub)

---

## Architecture

```
Frontend (React)
        │
        ▼
Vercel Serverless API
  ├── /api/news       → NewsData.io (category feed + pagination)
  ├── /api/search      → NewsData.io (search)
  └── /api/summarize   → Firestore cache check
                          → Jina AI Reader (full article)
                          → Groq LLaMA 3.1 (summarization)
                          → Firestore cache write
        │
        ▼
Firebase (Auth + Firestore)
```

---

## Key Engineering Decisions

- **Caching layer:** Summaries are cached in Firestore keyed by article URL and summary type (card vs. PDF), avoiding redundant LLM calls for repeat views.
- **Fallback content pipeline:** If full-article extraction via Jina fails (paywalled or blocked sites), the system falls back to the API-provided content, then description, then title — ensuring summaries are always generated from the best available text.
- **Image quality filtering:** Articles with generic, non-specific thumbnail images are filtered out in favor of a clean placeholder, keeping the feed visually consistent.
- **Rate limiting:** Each API route enforces IP-based request limits to protect against abuse of the AI and news APIs.

---

## Getting Started

```bash
git clone https://github.com/geethika-07/PulseFeed.git
cd PulseFeed/intern-proj-frontend
npm install
npm run dev
```

Create a `.env.local` file with:

```
NEWSDATA_API_KEY=your_newsdata_key
GROQ_API_KEY=your_groq_key
FIREBASE_SERVICE_ACCOUNT=your_firebase_admin_json
```






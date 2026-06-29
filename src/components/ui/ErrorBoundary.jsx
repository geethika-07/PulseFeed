

import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-ink-50">
          <div className="text-center p-8 bg-white rounded-2xl border border-ink-100 shadow-sm max-w-md">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="font-display font-bold text-xl text-ink-900 mb-2">
              Something went wrong
            </h2>
            <p className="text-ink-500 text-sm mb-6">
              We encountered an unexpected error. Please try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2 bg-signal text-white rounded-lg text-sm font-semibold hover:bg-signal-dark transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
import { Component } from "react";

// Without a boundary, a render error anywhere unmounts the whole React tree and
// the user is left on a blank white page with nothing to report. This catches
// it, shows a way out, and logs the error. Pass `resetKey` (e.g. the pathname)
// so navigating elsewhere clears the error instead of leaving the fallback up.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 p-8 text-center">
        <h2 className="text-2xl font-bold font-[YoungSerif] text-[#A72939]">Something went wrong</h2>
        <p className="text-gray-600 max-w-md">
          This page hit an error. Reloading usually fixes it. If it keeps happening, please report it.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="bg-[#A72939] hover:bg-[#8a1d2b] text-white px-5 py-2 rounded-lg font-semibold"
        >
          Reload page
        </button>
      </div>
    );
  }
}

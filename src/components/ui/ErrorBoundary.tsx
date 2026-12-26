import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  sectionName?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates rendering errors so a single widget crash never takes down the entire portfolio.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', this.props.sectionName ?? 'App', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#181818] p-6 text-center"
      >
        <AlertTriangle className="h-5 w-5 text-amber-400" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-zinc-100">
            {this.props.sectionName
              ? `${this.props.sectionName} couldn't load`
              : 'Something went wrong'}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Try reloading this section without losing the rest of the page.
          </p>
        </div>
        <button
          type="button"
          onClick={this.handleRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#101010] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </button>
      </div>
    );
  }
}

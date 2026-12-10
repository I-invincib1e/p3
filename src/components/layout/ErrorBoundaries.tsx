import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

function formatErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === 'string' && error.trim()) return error;
  return 'An unexpected rendering error occurred.';
}

function isChunkLoadError(error: unknown): boolean {
  const msg = formatErrorMessage(error);
  return /dynamically imported module|chunkloaderror|loading chunk|importing a module script failed/i.test(msg);
}

export class AppErrorBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state: { error: unknown } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main
          role="alert"
          className="flex min-h-[100svh] flex-col items-center justify-center bg-obsidian px-6 text-center text-platinum"
        >
          <p className="eyebrow">Recovery mode</p>
          <h1 className="mt-4 font-display text-4xl md:text-5xl">Something interrupted the render.</h1>
          <p className="mt-4 max-w-md text-sm text-platinum-muted">{formatErrorMessage(this.state.error)}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-8 border border-white/20 px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-platinum transition-colors hover:border-white/50"
          >
            Reload experience
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

type RouteBoundaryProps = {
  children: ReactNode;
  resetKey: string;
  onChunkRetry?: () => void;
};

type RouteBoundaryState = {
  error: unknown;
  retryCount: number;
};

export class RouteErrorBoundary extends Component<RouteBoundaryProps, RouteBoundaryState> {
  state: RouteBoundaryState = { error: null, retryCount: 0 };

  static getDerivedStateFromError(error: unknown): Partial<RouteBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Route render error:', error, info.componentStack);
  }

  componentDidUpdate(prevProps: RouteBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error !== null) {
      this.setState({ error: null, retryCount: 0 });
    }
  }

  private handleRetry = () => {
    const failedError = this.state.error;
    if (isChunkLoadError(failedError) && this.props.onChunkRetry) {
      this.props.onChunkRetry();
      return;
    }
    this.setState((prev) => ({ error: null, retryCount: prev.retryCount + 1 }));
  };

  render() {
    if (this.state.error) {
      return (
        <main
          id="main"
          role="alert"
          className="relative z-10 flex min-h-[75svh] flex-col items-center justify-center px-6 py-24 text-center text-platinum"
        >
          <p className="eyebrow text-violet-200/90">Route recovery</p>
          <h1 className="mt-4 font-display text-4xl md:text-5xl">This view hit a snag.</h1>
          <p className="mt-3 max-w-md text-sm text-platinum-muted">{formatErrorMessage(this.state.error)}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="border border-white/20 bg-obsidian-2 px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-platinum transition-colors hover:border-violet-300/60"
            >
              Retry route
            </button>
            <Link
              to="/"
              onClick={() => this.setState({ error: null, retryCount: 0 })}
              className="bg-platinum px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-white"
            >
              Back to Home
            </Link>
          </div>
        </main>
      );
    }

    return <div key={this.state.retryCount}>{this.props.children}</div>;
  }
}

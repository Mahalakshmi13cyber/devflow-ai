import { Component } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import Button from './Button';

/**
 * Top-level and route-level React Error Boundary with friendly recovery actions.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'Unexpected interface error.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-[60vh] w-full flex items-center justify-center p-6 bg-[var(--df-bg)] text-[var(--df-text)]"
        >
          <div className="max-w-md w-full rounded-xl bg-[var(--df-card)] border border-accent/40 shadow-card p-6 sm:p-8 flex flex-col items-center text-center gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 border border-accent/35 text-accent">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </span>

            <div className="flex flex-col gap-1.5">
              <h2 className="text-lg sm:text-xl font-bold text-[var(--df-text)]">
                Something went wrong
              </h2>
              <p className="text-sm text-[var(--df-text-muted)] leading-relaxed">
                DevFlow AI ran into an unexpected view error. Your local demo preferences remain
                intact.
              </p>
              {this.state.errorMessage ? (
                <p className="mt-1 rounded-md bg-[var(--df-bg)] border border-[var(--df-border)] px-3 py-1.5 font-mono text-xs text-[var(--df-text-muted)] break-words">
                  {this.state.errorMessage}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Button variant="primary" onClick={this.handleReset}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Try again</span>
              </Button>
              <Button variant="secondary" onClick={this.handleGoHome}>
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Go to Dashboard</span>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

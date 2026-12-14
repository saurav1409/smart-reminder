import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isInline = this.props.variant === 'inline';
    const content = (
      <div className="bg-paper border border-line rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-sm mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-coral-soft text-coral font-display font-black text-xl flex items-center justify-center mx-auto mb-4">
          !
        </div>
        <h2 className="font-display font-extrabold text-lg text-ink mb-1.5">
          {this.props.title || 'Something went wrong'}
        </h2>
        <p className="text-xs text-ink-soft mb-5 leading-relaxed">
          {this.props.description ||
            'A view failed to load. This can happen after a new update or on a brief connection drop.'}
        </p>
        <div className="flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={this.handleReset}
            className="px-4 py-2.5 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition active:scale-95"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2.5 rounded-xl bg-violet text-white text-xs font-semibold hover:opacity-95 transition active:scale-95"
          >
            Reload app
          </button>
        </div>
      </div>
    );

    if (isInline) {
      return <div className="w-full max-w-[840px] mx-auto py-6">{content}</div>;
    }

    return (
      <div className="min-h-screen bg-mist flex items-center justify-center p-4 font-body text-ink">
        {content}
      </div>
    );
  }
}

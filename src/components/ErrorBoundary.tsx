import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.group('💥 APPLICATION ERROR CAUGHT');
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('Component Stack:', errorInfo.componentStack);
    console.groupEnd();

    this.setState({
      error,
      errorInfo
    });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center">
            <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-6" />
            
            <h1 className="text-3xl font-serif text-stone-900 mb-4">
              Something went wrong
            </h1>
            
            <p className="text-stone-600 mb-8 leading-relaxed">
              We encountered an unexpected error. Don't worry - your data is safe and this has been logged for our team to investigate.
            </p>

            <div className="space-y-4">
              <button
                onClick={this.handleReload}
                className="w-full inline-flex items-center justify-center gap-2 bg-stone-900 text-white px-6 py-3 rounded-full font-medium transition-all duration-300 hover:bg-stone-800"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
              
              <button
                onClick={this.handleGoHome}
                className="w-full inline-flex items-center justify-center gap-2 bg-stone-100 text-stone-700 px-6 py-3 rounded-full font-medium transition-all duration-300 hover:bg-stone-200"
              >
                <Home className="w-4 h-4" />
                Go Home
              </button>
            </div>

            {/* Development error details */}
            {import.meta.env.DEV && this.state.error && (
              <details className="mt-8 text-left">
                <summary className="cursor-pointer text-sm text-stone-500 hover:text-stone-700">
                  Show Error Details (Dev Mode)
                </summary>
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-sm font-mono text-red-800 whitespace-pre-wrap">
                    {this.state.error.toString()}
                    {this.state.errorInfo?.componentStack}
                  </div>
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
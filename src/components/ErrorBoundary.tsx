import React, { ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import * as Sentry from '@sentry/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  errorId: string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

/**
 * Global Error Boundary for React components
 * Catches unhandled errors and displays recovery UI
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Generate unique error ID for tracking
    const errorId = `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Log to Sentry for monitoring
    Sentry.captureException(error, {
      contexts: {
        react: {
          componentStack: errorInfo.componentStack,
        },
      },
      tags: {
        errorId,
        errorBoundary: 'true',
      },
    });

    // Update state with error details
    this.setState({
      error,
      errorInfo,
      errorId,
    });

    // Log to console in development
    console.error('Error caught by boundary:', error, errorInfo);
  }

  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    });
  };

  goHome = (): void => {
    this.resetError();
    window.location.href = '/';
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error!, this.resetError);
      }

      // Default error UI
      return <ErrorFallback error={this.state.error} errorId={this.state.errorId} onReset={this.resetError} onHome={this.goHome} />;
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error: Error | null;
  errorId: string;
  onReset: () => void;
  onHome: () => void;
}

/**
 * Default error fallback UI component
 */
export function ErrorFallback({ error, errorId, onReset, onHome }: ErrorFallbackProps) {
  const isDevelopment = import.meta.env.MODE === 'development';

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-red-200 bg-white">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <div>
              <CardTitle className="text-xl text-red-900">Something Went Wrong</CardTitle>
              <CardDescription>An unexpected error occurred</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error ID for support */}
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <p className="text-xs font-mono text-red-700">Error ID: {errorId}</p>
            <p className="text-xs text-red-600 mt-1">Please share this ID if you contact support</p>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-gray-50 border border-gray-200 rounded p-3">
              <p className="text-sm font-medium text-gray-700">Error Details:</p>
              <p className="text-sm text-gray-600 mt-2 font-mono break-words">
                {error.message}
              </p>
            </div>
          )}

          {/* Development-only stack trace */}
          {isDevelopment && error?.stack && (
            <details className="bg-gray-50 border border-gray-200 rounded p-3">
              <summary className="text-sm font-medium text-gray-700 cursor-pointer">
                Stack Trace (Development Only)
              </summary>
              <pre className="text-xs text-gray-600 mt-2 overflow-auto max-h-40 font-mono">
                {error.stack}
              </pre>
            </details>
          )}

          {/* Recovery actions */}
          <div className="space-y-2">
            <p className="text-sm text-gray-600">What can you do?</p>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Try refreshing the page</li>
              <li>• Clear your browser cache</li>
              <li>• Check your internet connection</li>
              <li>• Contact support with the Error ID above</li>
            </ul>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 pt-4">
            <Button onClick={onReset} className="flex-1 bg-blue-600 hover:bg-blue-700">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            <Button onClick={onHome} variant="outline" className="flex-1">
              <Home className="h-4 w-4 mr-2" />
              Go Home
            </Button>
          </div>

          {/* Support contact */}
          <div className="text-center pt-2 border-t">
            <p className="text-xs text-gray-500">
              Need help?{' '}
              <a href="mailto:support@nairobiserviceconnect.com" className="text-blue-600 hover:underline">
                Contact Support
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * HOC to wrap a component with error boundary
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Partial<ErrorBoundaryProps>,
) {
  return function WrappedComponent(props: P) {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

/**
 * Hook to manually report errors to Sentry
 */
export function useErrorHandler() {
  return (error: Error | string, context?: Record<string, any>) => {
    const errorObj = typeof error === 'string' ? new Error(error) : error;

    Sentry.captureException(errorObj, {
      tags: {
        errorSource: 'useErrorHandler',
      },
      contexts: {
        custom: context,
      },
    });

    console.error('Error reported to Sentry:', error);
  };
}

/**
 * Component for displaying async operation errors
 */
export function AsyncErrorDisplay({
  error,
  onRetry,
  onDismiss,
}: {
  error: Error | null;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  if (!error) return null;

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
      <div className="flex gap-3">
        <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-medium text-red-900">Operation Failed</p>
          <p className="text-sm text-red-700 mt-1">{error.message}</p>
          <div className="flex gap-2 mt-3">
            {onRetry && (
              <Button size="sm" onClick={onRetry} className="bg-red-600 hover:bg-red-700">
                Try Again
              </Button>
            )}
            {onDismiss && (
              <Button size="sm" variant="outline" onClick={onDismiss}>
                Dismiss
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

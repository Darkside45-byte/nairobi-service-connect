import * as Sentry from "@sentry/react";
import { BrowserTracing } from "@sentry/tracing";

// Initialize Sentry with advanced features
if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    
    // Performance monitoring
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
    
    // Session replay for debugging
    integrations: [
      new BrowserTracing({
        // Set sampling rate for performance monitoring
        tracingOrigins: [
          /^\//,
          /^https:\/\/[^/]*\.supabase\.co/,
          /^https:\/\/[^/]*\.sentry\.io/,
        ],
        routingInstrumentation: Sentry.reactRouterV6Instrumentation(
          window.history
        ),
      }),
      new Sentry.Replay({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    
    // Session replay sampling
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    
    // Release tracking
    release: import.meta.env.VITE_APP_VERSION || '0.0.0',
    
    // Ignored errors
    ignoreErrors: [
      // Third-party scripts
      'top.GLOBALS',
      'gtag is not defined',
      // Expected errors
      'ResizeObserver loop limit exceeded',
      'Non-Error promise rejection captured',
    ],
    
    // Before send hook for filtering
    beforeSend(event, hint) {
      // Ignore errors in development
      if (import.meta.env.DEV) {
        return null;
      }
      return event;
    },
    
    // Debug mode
    debug: import.meta.env.DEV,
  });
}

/**
 * Set user context for error tracking
 */
export function setSentryUser(userId: string, email?: string, role?: string) {
  if (!import.meta.env.VITE_SENTRY_DSN) return;
  
  Sentry.setUser({
    id: userId,
    email: email,
    role: role,
  });
}

/**
 * Clear user context on logout
 */
export function clearSentryUser() {
  if (!import.meta.env.VITE_SENTRY_DSN) return;
  Sentry.setUser(null);
}

/**
 * Capture custom events/metrics
 */
export function captureEvent(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info',
  extra?: Record<string, any>
) {
  if (!import.meta.env.VITE_SENTRY_DSN) return;
  
  Sentry.captureMessage(message, level);
  if (extra) {
    Sentry.setContext('additional', extra);
  }
}

/**
 * Track page views
 */
export function trackPageView(path: string) {
  if (!import.meta.env.VITE_SENTRY_DSN) return;
  
  Sentry.captureMessage(`Page view: ${path}`, 'info');
}

/**
 * Track user actions/conversions
 */
export function trackConversion(action: string, metadata?: Record<string, any>) {
  if (!import.meta.env.VITE_SENTRY_DSN) return;
  
  Sentry.captureMessage(`Conversion: ${action}`, 'info');
  if (metadata) {
    Sentry.setContext('conversion', metadata);
  }
}

export default Sentry;

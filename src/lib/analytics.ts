// Analytics integration for Google Analytics and custom tracking

export interface AnalyticsEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
  metadata?: Record<string, any>;
}

/**
 * Initialize Google Analytics
 */
export function initializeAnalytics(gaId?: string) {
  if (!gaId) return;
  
  // Load GA script
  const script = document.createElement('script');
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  script.async = true;
  document.head.appendChild(script);
  
  // Initialize GA
  window.dataLayer = window.dataLayer || [];
  function gtag(action: string, ...args: any[]) {
    window.dataLayer.push({ 'event': action, ...args });
  }
  gtag('js', new Date());
  gtag('config', gaId);
  
  return gtag;
}

/**
 * Track page view
 */
export function trackPageView(path: string, title?: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('pageview', {
      page_path: path,
      page_title: title || document.title,
    });
  }
  
  // Custom analytics
  logAnalyticsEvent({
    category: 'page',
    action: 'view',
    label: path,
  });
}

/**
 * Track user events
 */
export function trackEvent(event: AnalyticsEvent) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', event.action, {
      event_category: event.category,
      event_label: event.label,
      value: event.value,
      ...event.metadata,
    });
  }
}

/**
 * Track conversions (signup, booking, etc)
 */
export function trackConversion(conversionType: string, value?: number) {
  trackEvent({
    category: 'conversion',
    action: conversionType,
    value,
  });
  
  // Log to backend
  logAnalyticsEvent({
    category: 'conversion',
    action: conversionType,
    value,
  });
}

/**
 * Track user signup
 */
export function trackSignup(method: string) {
  trackEvent({
    category: 'auth',
    action: 'signup',
    label: method,
  });
}

/**
 * Track user login
 */
export function trackLogin(method: string) {
  trackEvent({
    category: 'auth',
    action: 'login',
    label: method,
  });
}

/**
 * Track booking creation
 */
export function trackBooking(serviceId: string, price: number) {
  trackConversion('booking', Math.round(price * 100)); // In cents
  trackEvent({
    category: 'booking',
    action: 'create',
    label: serviceId,
    value: price,
  });
}

/**
 * Track search
 */
export function trackSearch(query: string, resultCount: number) {
  trackEvent({
    category: 'search',
    action: 'perform',
    label: query,
    value: resultCount,
  });
}

/**
 * Track button clicks
 */
export function trackButtonClick(buttonName: string, section?: string) {
  trackEvent({
    category: 'button',
    action: 'click',
    label: buttonName,
    metadata: { section },
  });
}

/**
 * Track form submissions
 */
export function trackFormSubmit(formName: string, success: boolean) {
  trackEvent({
    category: 'form',
    action: 'submit',
    label: formName,
    metadata: { success },
  });
}

/**
 * Log analytics event to backend (optional)
 */
async function logAnalyticsEvent(event: AnalyticsEvent) {
  try {
    await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...event,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      }),
    });
  } catch (error) {
    // Silently fail - analytics should not break the app
    console.debug('Analytics event logging failed:', error);
  }
}

/**
 * Set user properties for analytics
 */
export function setAnalyticsUser(userId: string, properties?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'user_set', {
      user_id: userId,
      ...properties,
    });
  }
}

/**
 * Track time spent on page
 */
export function trackTimeOnPage(path: string, seconds: number) {
  if (seconds < 3) return; // Only track if user spent meaningful time
  
  trackEvent({
    category: 'engagement',
    action: 'time_on_page',
    label: path,
    value: Math.round(seconds),
  });
}

// Declare global gtag function
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

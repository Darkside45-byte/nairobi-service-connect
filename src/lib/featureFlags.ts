/**
 * Feature Flags Utility
 * 
 * Centralized feature flag management for safe feature rollouts,
 * A/B testing, and experimentation.
 */

export type Environment = 'development' | 'staging' | 'production';
export type UserSegment = 'all' | 'beta_testers' | 'providers' | 'admins' | 'percentage';

interface FeatureFlag {
  name: string;
  description: string;
  enabled: boolean;
  enabledEnvironments?: Environment[];
  userSegments?: UserSegment[];
  rolloutPercentage?: number; // 0-100 for percentage-based rollout
  targetUserIds?: string[]; // For specific user testing
  expiresAt?: Date;
}

// Feature flag definitions
const features: Record<string, FeatureFlag> = {
  // Core features
  booking: {
    name: 'Service Booking',
    description: 'Enable service booking functionality',
    enabled: true,
    enabledEnvironments: ['development', 'staging', 'production'],
  },

  providerDashboard: {
    name: 'Provider Dashboard',
    description: 'Service provider dashboard and service management',
    enabled: true,
    enabledEnvironments: ['development', 'staging', 'production'],
  },

  adminPanel: {
    name: 'Admin Panel',
    description: 'Administrator dashboard and controls',
    enabled: true,
    enabledEnvironments: ['development', 'staging', 'production'],
  },

  // Beta features
  advancedAnalytics: {
    name: 'Advanced Analytics',
    description: 'Enhanced analytics and reporting for providers',
    enabled: true,
    enabledEnvironments: ['development', 'staging'],
    userSegments: ['beta_testers', 'providers'],
    rolloutPercentage: 20, // 20% of eligible users
  },

  socialLogin: {
    name: 'Social Login',
    description: 'Enable Google and GitHub OAuth login',
    enabled: false,
    enabledEnvironments: ['development'],
    userSegments: ['beta_testers'],
  },

  paymentIntegration: {
    name: 'Payment Integration',
    description: 'Enable payment processing (Stripe/PayPal)',
    enabled: false,
    enabledEnvironments: ['development'],
    userSegments: ['beta_testers', 'admins'],
  },

  realTimeNotifications: {
    name: 'Real-time Notifications',
    description: 'Push notifications for bookings and messages',
    enabled: false,
    enabledEnvironments: ['development', 'staging'],
    rolloutPercentage: 10,
  },

  // Experimental features
  aiRecommendations: {
    name: 'AI Recommendations',
    description: 'Machine learning based service recommendations',
    enabled: false,
    enabledEnvironments: ['development'],
    userSegments: ['beta_testers'],
  },

  advancedSearch: {
    name: 'Advanced Search',
    description: 'Improved search with filters and facets',
    enabled: false,
    enabledEnvironments: ['development', 'staging'],
    rolloutPercentage: 15,
  },

  darkMode: {
    name: 'Dark Mode',
    description: 'Dark theme support',
    enabled: false,
    enabledEnvironments: ['development'],
  },

  // Performance features
  incrementalStaticRegeneration: {
    name: 'Incremental Static Regeneration',
    description: 'Cache service listings for faster load times',
    enabled: false,
    enabledEnvironments: ['staging', 'production'],
  },

  offlineMode: {
    name: 'Offline Mode',
    description: 'Use cached data when offline',
    enabled: false,
    enabledEnvironments: ['development'],
  },
};

/**
 * Get current environment
 */
function getCurrentEnvironment(): Environment {
  const env = import.meta.env.MODE as Environment;
  return env === 'production' ? 'production' : 'development';
}

/**
 * Get current user segment based on user data
 */
function getUserSegments(userId?: string, isProvider?: boolean, isAdmin?: boolean): UserSegment[] {
  const segments: UserSegment[] = ['all'];

  if (isAdmin) segments.push('admins');
  if (isProvider) segments.push('providers');

  // Check if user is in beta tester list (from localStorage or server)
  const betaTesters = localStorage.getItem('betaTesters')?.split(',') || [];
  if (userId && betaTesters.includes(userId)) {
    segments.push('beta_testers');
  }

  segments.push('percentage');

  return segments;
}

/**
 * Check if a user should be included in percentage-based rollout
 */
function shouldIncludeInRollout(userId?: string, percentage: number = 100): boolean {
  if (!userId) return Math.random() * 100 < percentage;

  // Use user ID hash for consistent rollout
  const hash = Array.from(userId).reduce((acc, char) => {
    return ((acc << 5) - acc) + char.charCodeAt(0);
  }, 0);

  return (Math.abs(hash) % 100) < percentage;
}

/**
 * Check if a feature flag is enabled for the current user
 */
export function isFeatureEnabled(
  flagName: string,
  userId?: string,
  isProvider?: boolean,
  isAdmin?: boolean,
): boolean {
  const flag = features[flagName];

  // Feature doesn't exist, default to false
  if (!flag) return false;

  // Feature is disabled globally
  if (!flag.enabled) return false;

  const currentEnv = getCurrentEnvironment();

  // Check if feature is enabled in current environment
  if (flag.enabledEnvironments && !flag.enabledEnvironments.includes(currentEnv)) {
    return false;
  }

  // Check if feature has expired
  if (flag.expiresAt && new Date() > flag.expiresAt) {
    return false;
  }

  // Check specific user targeting
  if (userId && flag.targetUserIds?.includes(userId)) {
    return true;
  }

  // Check user segment targeting
  if (flag.userSegments) {
    const userSegments = getUserSegments(userId, isProvider, isAdmin);
    const hasSegment = flag.userSegments.some(segment => userSegments.includes(segment));

    if (!hasSegment) return false;
  }

  // Check percentage-based rollout
  if (flag.rolloutPercentage !== undefined) {
    return shouldIncludeInRollout(userId, flag.rolloutPercentage);
  }

  return true;
}

/**
 * React Hook for using feature flags
 */
export function useFeatureFlag(
  flagName: string,
  userId?: string,
  isProvider?: boolean,
  isAdmin?: boolean,
): boolean {
  return isFeatureEnabled(flagName, userId, isProvider, isAdmin);
}

/**
 * Get all enabled features for current user
 */
export function getEnabledFeatures(
  userId?: string,
  isProvider?: boolean,
  isAdmin?: boolean,
): string[] {
  return Object.keys(features).filter(flagName =>
    isFeatureEnabled(flagName, userId, isProvider, isAdmin),
  );
}

/**
 * Get feature flag metadata
 */
export function getFeatureInfo(flagName: string): FeatureFlag | null {
  return features[flagName] || null;
}

/**
 * Admin: Enable a feature flag
 */
export function enableFeature(flagName: string): void {
  if (features[flagName]) {
    features[flagName].enabled = true;
  }
}

/**
 * Admin: Disable a feature flag
 */
export function disableFeature(flagName: string): void {
  if (features[flagName]) {
    features[flagName].enabled = false;
  }
}

/**
 * Admin: Set rollout percentage
 */
export function setRolloutPercentage(flagName: string, percentage: number): void {
  if (features[flagName]) {
    features[flagName].rolloutPercentage = Math.max(0, Math.min(100, percentage));
  }
}

/**
 * Admin: Add user to beta testers
 */
export function addBetaTester(userId: string): void {
  const betaTesters = localStorage.getItem('betaTesters')?.split(',') || [];
  if (!betaTesters.includes(userId)) {
    betaTesters.push(userId);
    localStorage.setItem('betaTesters', betaTesters.join(','));
  }
}

/**
 * Admin: Remove user from beta testers
 */
export function removeBetaTester(userId: string): void {
  const betaTesters = localStorage.getItem('betaTesters')?.split(',') || [];
  const filtered = betaTesters.filter(id => id !== userId);
  localStorage.setItem('betaTesters', filtered.join(','));
}

/**
 * Export all feature flags (for debugging)
 */
export function getAllFeatures(): Record<string, FeatureFlag> {
  return { ...features };
}

/**
 * Example usage component
 */
export const FeatureFlagExamples = () => {
  // In a component:
  // const canBook = useFeatureFlag('booking', userId, isProvider, isAdmin);
  // return canBook ? <BookingForm /> : <BookingComingSoon />;

  // Or conditionally render:
  // {isFeatureEnabled('advancedAnalytics', userId) && <AnalyticsPanel />}

  // Or in API calls:
  // if (!isFeatureEnabled('paymentIntegration')) {
  //   throw new Error('Payment feature not enabled');
  // }

  return null;
};

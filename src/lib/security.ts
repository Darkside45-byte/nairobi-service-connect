// Security headers middleware for Vite/React SPA
// These should be configured in your server (Vercel, Docker, etc.)

export const securityHeaders = {
  // Content Security Policy - strict to prevent XSS
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://*.sentry.io https://*.google-analytics.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https:",
    "connect-src 'self' https://*.supabase.co https://*.sentry.io https://*.google-analytics.com",
    "frame-src 'self' https://*.stripe.com",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),

  // Prevent clickjacking
  'X-Frame-Options': 'DENY',

  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',

  // Enable XSS protection in older browsers
  'X-XSS-Protection': '1; mode=block',

  // Enforce HTTPS
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',

  // Referrer policy
  'Referrer-Policy': 'strict-origin-when-cross-origin',

  // Permissions policy (formerly Feature Policy)
  'Permissions-Policy': [
    'camera=();',
    'microphone=();',
    'geolocation=();',
    'payment=();',
  ].join(' '),
};

// Rate limiting configuration
export const rateLimitConfig = {
  // Auth endpoints - strict
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: 'Too many auth attempts, please try again later',
  },
  // API endpoints - moderate
  api: {
    windowMs: 60 * 1000, // 1 minute
    max: 30, // 30 requests per minute
    message: 'Too many requests, please try again later',
  },
  // General - relaxed
  general: {
    windowMs: 60 * 1000, // 1 minute
    max: 100, // 100 requests per minute
    message: 'Too many requests, please try again later',
  },
};

// Input sanitization config
export const sanitizationConfig = {
  // Max input lengths
  maxEmailLength: 254,
  maxPasswordLength: 128,
  maxNameLength: 100,
  maxDescriptionLength: 5000,
  maxPhoneLength: 20,

  // Disallowed characters for specific fields
  disallowedCharacters: {
    email: /[<>()[\]\\,;:\s@"]/g,
    phone: /[^0-9+\-\s()]/g,
    name: /[<>{}[\]\\]/g,
  },
};

// CORS configuration
export const corsConfig = {
  origin: process.env.NODE_ENV === 'production'
    ? ['https://yourdomain.com', 'https://www.yourdomain.com']
    : ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

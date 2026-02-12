/**
 * Company Configuration
 * 
 * Centralized company information used across the application
 */

export const COMPANY_CONFIG = {
  name: import.meta.env.VITE_COMPANY_NAME || 'Nairobi Service Connect',
  email: import.meta.env.VITE_COMPANY_EMAIL || 'freemanriley455@gmail.com',
  phone: import.meta.env.VITE_COMPANY_PHONE || '+254769553423',
  location: import.meta.env.VITE_COMPANY_LOCATION || 'Nairobi, Kenya',
  
  // Formatted versions
  phoneFormatted: formatPhoneNumber(import.meta.env.VITE_COMPANY_PHONE || '+254769553423'),
  emailDisplay: import.meta.env.VITE_COMPANY_EMAIL || 'freemanriley455@gmail.com',
  
  // Social & Web
  website: import.meta.env.VITE_APP_URL || 'https://nairobiserviceconnect.com',
  socialMedia: {
    facebook: 'https://facebook.com/nairobiserviceconnect',
    twitter: 'https://twitter.com/nairobiserviceconnect',
    instagram: 'https://instagram.com/nairobiserviceconnect',
    linkedin: 'https://linkedin.com/company/nairobiserviceconnect',
  },
  
  // Support
  supportEmail: 'support@nairobiserviceconnect.com',
  supportPhone: '+254769553423',
  
  // Business Hours
  businessHours: {
    monday: '8:00 AM - 6:00 PM',
    tuesday: '8:00 AM - 6:00 PM',
    wednesday: '8:00 AM - 6:00 PM',
    thursday: '8:00 AM - 6:00 PM',
    friday: '8:00 AM - 6:00 PM',
    saturday: '10:00 AM - 4:00 PM',
    sunday: 'Closed',
  },
  
  // Meta
  tagline: "Kenya's trusted marketplace for verified local service providers",
  description: 'Nairobi Service Connect connects you with verified, professional service providers in Nairobi. Browse, book, and manage services with confidence.',
  
  // Legal
  termsUrl: '/terms',
  privacyUrl: '/privacy',
  cookiePolicyUrl: '/cookies',
  
  // Currency & Location
  currency: 'KES',
  currencySymbol: 'KSh',
  countryCode: 'KE',
};

/**
 * Format phone number for display
 */
function formatPhoneNumber(phone: string): string {
  // Remove any non-digit characters except leading +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // Format: +254 769 553 423
  if (cleaned.startsWith('+254')) {
    const rest = cleaned.slice(4);
    return `+254 ${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6)}`;
  }
  
  return phone;
}

/**
 * Get contact info as object
 */
export function getContactInfo() {
  return {
    email: COMPANY_CONFIG.email,
    phone: COMPANY_CONFIG.phone,
    location: COMPANY_CONFIG.location,
    website: COMPANY_CONFIG.website,
    supportEmail: COMPANY_CONFIG.supportEmail,
  };
}

/**
 * Get business hours for a specific day
 */
export function getBusinessHours(day: keyof typeof COMPANY_CONFIG.businessHours) {
  return COMPANY_CONFIG.businessHours[day] || 'N/A';
}

/**
 * Check if business is currently open
 */
export function isBusinessOpen(): boolean {
  const now = new Date();
  const dayName = now.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() as keyof typeof COMPANY_CONFIG.businessHours;
  const todayHours = COMPANY_CONFIG.businessHours[dayName];
  
  if (todayHours === 'Closed') return false;
  
  // Parse hours (simplified - doesn't handle all edge cases)
  // For production, use a proper time library
  return true;
}

export default COMPANY_CONFIG;

// SEO utilities for meta tags, structured data, and optimization

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  url: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  author?: string;
  publishedDate?: string;
  updatedDate?: string;
}

/**
 * Update document meta tags for SEO
 */
export function updateSEO(config: SEOConfig) {
  // Title
  document.title = config.title;
  updateOrCreateMeta('name', 'title', config.title);
  updateOrCreateMeta('property', 'og:title', config.title);
  updateOrCreateMeta('name', 'twitter:title', config.title);

  // Description
  updateOrCreateMeta('name', 'description', config.description);
  updateOrCreateMeta('property', 'og:description', config.description);
  updateOrCreateMeta('name', 'twitter:description', config.description);

  // Keywords
  if (config.keywords?.length) {
    updateOrCreateMeta('name', 'keywords', config.keywords.join(', '));
  }

  // URL
  updateOrCreateMeta('property', 'og:url', config.url);
  updateOrCreateMeta('name', 'canonical', config.url);

  // Image
  if (config.image) {
    updateOrCreateMeta('property', 'og:image', config.image);
    updateOrCreateMeta('name', 'twitter:image', config.image);
  }

  // Type
  updateOrCreateMeta('property', 'og:type', config.type || 'website');

  // Twitter Card
  updateOrCreateMeta('name', 'twitter:card', 'summary_large_image');

  // Article metadata
  if (config.publishedDate) {
    updateOrCreateMeta('property', 'article:published_time', config.publishedDate);
  }
  if (config.updatedDate) {
    updateOrCreateMeta('property', 'article:modified_time', config.updatedDate);
  }
  if (config.author) {
    updateOrCreateMeta('property', 'article:author', config.author);
  }
}

/**
 * Update or create a meta tag
 */
function updateOrCreateMeta(attribute: string, value: string, content: string) {
  let meta = document.querySelector(`meta[${attribute}="${value}"]`) as HTMLMetaElement;
  
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, value);
    document.head.appendChild(meta);
  }
  
  meta.content = content;
}

/**
 * Set canonical URL
 */
export function setCanonical(url: string) {
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  
  canonical.href = url;
}

/**
 * Generate structured data (JSON-LD)
 */
export function setStructuredData(data: any) {
  let script = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement;
  
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  
  script.textContent = JSON.stringify(data);
}

/**
 * Organization structured data
 */
export function setOrganizationData(org: {
  name: string;
  url: string;
  logo?: string;
  description?: string;
  email?: string;
  phone?: string;
}) {
  setStructuredData({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    ...org,
  });
}

/**
 * Business/LocalBusiness structured data
 */
export function setLocalBusinessData(business: {
  name: string;
  url: string;
  telephone?: string;
  email?: string;
  address?: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
  };
  image?: string;
  priceRange?: string;
}) {
  setStructuredData({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    ...business,
  });
}

/**
 * Product structured data
 */
export function setProductData(product: {
  name: string;
  description: string;
  image?: string;
  price: number;
  priceCurrency?: string;
  rating?: number;
  reviewCount?: number;
  url: string;
}) {
  setStructuredData({
    '@context': 'https://schema.org',
    '@type': 'Product',
    ...product,
    priceCurrency: product.priceCurrency || 'USD',
  });
}

/**
 * Generate sitemap XML (for static generation)
 */
export function generateSitemap(pages: Array<{
  path: string;
  priority?: number;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
}>) {
  const baseUrl = window.location.origin;
  
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (page) => `
  <url>
    <loc>${baseUrl}${page.path}</loc>
    ${page.changefreq ? `<changefreq>${page.changefreq}</changefreq>` : ''}
    ${page.priority ? `<priority>${page.priority}</priority>` : '<priority>0.5</priority>'}
  </url>`
  )
  .join('')}
</urlset>`;

  return xml;
}

/**
 * Generate robots.txt content
 */
export function generateRobotsTxt() {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api
Disallow: /private

Sitemap: ${window.location.origin}/sitemap.xml
`;
}

/**
 * Track page views with GTM (if available)
 */
export function trackPageViewGTM(path: string) {
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push({
      event: 'pageview',
      page: path,
    });
  }
}

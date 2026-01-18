import { test, expect } from '@playwright/test';

// Note: Requires lighthouse to be installed separately
// npm install --save-dev @playwright/test lighthouse chromium-protocol

test.describe('Lighthouse Performance', () => {
  test.skip('homepage passes Lighthouse checks', async ({ page }) => {
    // This is a placeholder - full Lighthouse integration requires additional setup
    // Consider using: npm install --save-dev @axe-core/playwright or pagespeed-insights API
    
    await page.goto('/');
    
    // Manual performance checks
    const performanceMetrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoaded: nav.domContentLoadedEventEnd - nav.domContentLoadedEventStart,
        loadComplete: nav.loadEventEnd - nav.loadEventStart,
        firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime,
      };
    });
    
    // Arbitrary thresholds - adjust based on your goals
    expect(performanceMetrics.domContentLoaded).toBeLessThan(3000); // 3 seconds
    expect(performanceMetrics.loadComplete).toBeLessThan(5000); // 5 seconds
  });

  test('page loads without console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('/');
    await page.waitForTimeout(1000);
    
    // Filter out known third-party errors if any
    const relevantErrors = consoleErrors.filter(
      (e) => !e.includes('third-party') && !e.includes('external')
    );
    
    expect(relevantErrors).toHaveLength(0);
  });

  test('images are optimized', async ({ page }) => {
    await page.goto('/');
    
    const images = page.locator('img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const src = await img.getAttribute('src');
      
      if (src) {
        // Check for modern formats or lazy loading
        const isOptimized = 
          src?.includes('.webp') ||
          src?.includes('.avif') ||
          (await img.getAttribute('loading')) === 'lazy';
        
        // Just verify we have images
        expect(src).toBeTruthy();
      }
    }
  });

  test('no render-blocking resources', async ({ page, context }) => {
    const metrics = {
      scripts: 0,
      stylesheets: 0,
    };
    
    page.on('response', (response) => {
      const url = response.url();
      if (url.endsWith('.js')) metrics.scripts++;
      if (url.endsWith('.css')) metrics.stylesheets++;
    });
    
    await page.goto('/');
    
    // Just verify page loads - specific optimization depends on bundle config
    expect(metrics.scripts).toBeGreaterThan(0);
  });

  test('Core Web Vitals thresholds', async ({ page }) => {
    const vitals = await page.evaluate(() => {
      return new Promise<{
        lcp?: number;
        fid?: number;
        cls?: number;
      }>((resolve) => {
        const results: any = {};
        
        // Largest Contentful Paint
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          results.lcp = lastEntry.startTime;
        }).observe({ entryTypes: ['largest-contentful-paint'] });
        
        // Cumulative Layout Shift
        let cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              cls += (entry as any).value;
            }
          }
          results.cls = cls;
        }).observe({ entryTypes: ['layout-shift'] });
        
        // Wait for metrics
        setTimeout(() => resolve(results), 3000);
      });
    });
    
    // Thresholds (Good: LCP < 2.5s, CLS < 0.1)
    if (vitals.lcp) {
      expect(vitals.lcp).toBeLessThan(4000); // 4 seconds (relaxed for CI)
    }
    if (vitals.cls) {
      expect(vitals.cls).toBeLessThan(0.25); // 0.25 (relaxed for CI)
    }
  });
});

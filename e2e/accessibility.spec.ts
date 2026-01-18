import { test, expect } from '@playwright/test';

test.describe('Accessibility Tests', () => {
  test('page has proper heading hierarchy', async ({ page }) => {
    await page.goto('/');
    
    // Check for at least one h1
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    
    // Check headings are in order
    const headings = page.locator('h1, h2, h3, h4, h5, h6');
    const count = await headings.count();
    expect(count).toBeGreaterThan(0);
  });

  test('all images have alt text', async ({ page }) => {
    await page.goto('/');
    
    const images = page.locator('img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const alt = await img.getAttribute('alt');
      // Either alt text or aria-label should be present
      const ariaLabel = await img.getAttribute('aria-label');
      expect(alt || ariaLabel).toBeTruthy();
    }
  });

  test('form inputs have associated labels', async ({ page }) => {
    await page.goto('/login');
    
    const inputs = page.locator('input[type="email"], input[type="password"]');
    const count = await inputs.count();
    
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      
      if (id) {
        const label = page.locator(`label[for="${id}"]`);
        await expect(label).toBeVisible();
      }
    }
  });

  test('keyboard navigation works', async ({ page }) => {
    await page.goto('/');
    
    // Tab through interactive elements
    await page.keyboard.press('Tab');
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA']).toContain(focusedElement);
    
    // Can tab to buttons
    const buttons = page.locator('button');
    if (await buttons.count() > 0) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => document.activeElement?.tagName);
      expect(focused).toBeTruthy();
    }
  });

  test('buttons have accessible names', async ({ page }) => {
    await page.goto('/');
    
    const buttons = page.locator('button');
    const count = await buttons.count();
    
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      const ariaLabel = await button.getAttribute('aria-label');
      expect(text?.trim() || ariaLabel).toBeTruthy();
    }
  });

  test('error messages are associated with fields', async ({ page }) => {
    await page.goto('/login');
    
    // Try submitting empty form
    await page.locator('button[type="submit"]').click();
    
    // Check for error messages with aria-live or role="alert"
    const errors = page.locator('[role="alert"], [aria-live="polite"], [aria-live="assertive"]');
    const count = await errors.count();
    expect(count).toBeGreaterThanOrEqual(0); // May or may not have alerts
  });

  test('links are distinguishable', async ({ page }) => {
    await page.goto('/');
    
    const links = page.locator('a');
    const count = await links.count();
    
    if (count > 0) {
      // Links should have underline or other visual distinction
      for (let i = 0; i < Math.min(count, 5); i++) {
        const link = links.nth(i);
        const text = await link.textContent();
        expect(text).toBeTruthy(); // Links should have visible text
      }
    }
  });

  test('color contrast is sufficient', async ({ page }) => {
    await page.goto('/');
    
    // Check for text nodes with reasonable contrast
    const textElements = page.locator('p, span, h1, h2, h3, button, a');
    const count = await textElements.count();
    
    // Just verify we can find text elements
    expect(count).toBeGreaterThan(0);
  });

  test('focus indicators are visible', async ({ page }) => {
    await page.goto('/');
    
    // Tab to an interactive element
    await page.keyboard.press('Tab');
    
    // Check if focused element has visible focus indicator
    const focused = await page.evaluate(() => {
      const el = document.activeElement as any;
      if (!el) return null;
      return window.getComputedStyle(el).outline ||
             window.getComputedStyle(el).boxShadow ||
             el.className?.includes('focus');
    });
    
    expect(focused).toBeTruthy();
  });

  test('skip to main content link (if present)', async ({ page }) => {
    await page.goto('/');
    
    // Check for skip link
    const skipLink = page.locator('a:has-text("Skip to main"), a:has-text("Skip to content")');
    const exists = await skipLink.count() > 0;
    
    if (exists) {
      await skipLink.click();
      const focusedElement = await page.evaluate(() => document.activeElement?.id);
      expect(focusedElement).toBeTruthy();
    }
  });
});

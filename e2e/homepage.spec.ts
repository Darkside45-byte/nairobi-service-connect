import { test, expect } from '@playwright/test';

test('homepage loads and displays hero section', async ({ page }) => {
  await page.goto('/');
  
  // Check for main heading
  const heading = page.locator('h1');
  await expect(heading).toBeVisible();
  
  // Check for CTA button
  const ctaButton = page.locator('button:has-text("Get Started")');
  await expect(ctaButton).toBeVisible();
});

test('navigation menu is accessible', async ({ page }) => {
  await page.goto('/');
  
  // Check for navbar
  const nav = page.locator('nav');
  await expect(nav).toBeVisible();
  
  // Check for Services link
  const servicesLink = page.locator('a:has-text("Services")');
  await expect(servicesLink).toBeVisible();
});

test('can navigate to Services page', async ({ page }) => {
  await page.goto('/');
  
  // Click Services navigation link
  await page.locator('a:has-text("Services")').click();
  
  // Verify we're on Services page
  await expect(page).toHaveURL(/\/services/);
});

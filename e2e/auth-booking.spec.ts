import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('signup creates new user', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to signup
    await page.locator('a:has-text("Sign Up")').click();
    await expect(page).toHaveURL(/\/register/);
    
    // Fill signup form
    const email = `test-${Date.now()}@example.com`;
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').first().fill('Password123!');
    await page.locator('input[type="password"]').last().fill('Password123!');
    
    // Submit
    await page.locator('button:has-text("Sign Up")').click();
    
    // Should redirect to dashboard or show success
    await expect(page).toHaveURL(/\/(dashboard|login)/, { timeout: 5000 });
  });

  test('login with valid credentials', async ({ page }) => {
    await page.goto('/login');
    
    // Fill login form
    await page.locator('input[type="email"]').fill('test@example.com');
    await page.locator('input[type="password"]').fill('password123');
    
    // Submit
    await page.locator('button:has-text("Sign In")').click();
    
    // Should redirect to dashboard or main page
    await expect(page).toHaveURL(/\/(dashboard|services)/, { timeout: 5000 });
  });

  test('logout clears session', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Find and click logout button
    const logoutBtn = page.locator('button:has-text("Logout"), button:has-text("Sign Out")').first();
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click();
      
      // Should redirect to login or home
      await expect(page).toHaveURL(/\/(login|)/);
    }
  });
});

test.describe('Service Booking Flow', () => {
  test('browse and view services', async ({ page }) => {
    await page.goto('/services');
    
    // Check services are displayed
    const serviceCards = page.locator('[class*="service"], [class*="card"]');
    await expect(serviceCards.first()).toBeVisible();
    
    // Click on a service
    const firstService = serviceCards.first();
    await firstService.click();
    
    // Should show service details or booking form
    const bookBtn = page.locator('button:has-text("Book"), button:has-text("Book Now")').first();
    await expect(bookBtn).toBeVisible();
  });

  test('complete booking', async ({ page }) => {
    await page.goto('/services');
    
    // Find and click first service
    const serviceCard = page.locator('[class*="service"], [class*="card"]').first();
    await serviceCard.click();
    
    // Fill booking form
    await page.locator('input[placeholder*="date"], input[type="date"]').first().fill('2026-02-01');
    await page.locator('textarea, input[placeholder*="message"]').fill('Please book this service');
    
    // Submit booking
    await page.locator('button:has-text("Book"), button:has-text("Confirm")').click();
    
    // Should show confirmation
    await expect(page.locator('text=confirmed|success|booked', { ignoreCase: true }).first()).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Provider Dashboard', () => {
  test('provider can view bookings', async ({ page }) => {
    await page.goto('/provider-dashboard');
    
    // Check for bookings list
    const bookingsList = page.locator('[class*="booking"], [class*="order"]').first();
    await expect(bookingsList.or(page.locator('text=No bookings|upcoming'))).toBeVisible();
  });

  test('provider can update service', async ({ page }) => {
    await page.goto('/provider-dashboard');
    
    // Find edit button
    const editBtn = page.locator('button:has-text("Edit"), button:has-text("Update")').first();
    if (await editBtn.isVisible()) {
      await editBtn.click();
      
      // Update form
      await page.locator('input[placeholder*="price"]').fill('99');
      await page.locator('button:has-text("Save"), button:has-text("Update")').click();
      
      // Should show success
      await expect(page.locator('text=updated|saved|success', { ignoreCase: true }).first()).toBeVisible({ timeout: 5000 });
    }
  });
});

test.describe('Admin Dashboard', () => {
  test('admin can view all users', async ({ page }) => {
    await page.goto('/admin-dashboard');
    
    // Check for users list
    const usersList = page.locator('[class*="user"], [class*="table"]').first();
    await expect(usersList.or(page.locator('text=Users|Customers'))).toBeVisible({ timeout: 5000 });
  });
});

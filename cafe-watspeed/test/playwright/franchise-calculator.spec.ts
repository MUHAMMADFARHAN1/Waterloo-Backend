import { test, expect } from '@playwright/test';

test.describe('Franchise Calculator Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/franchise/calculator');
  });

  test('should load the page with correct title, heading, inputs, button, and hidden result', async ({
    page,
  }) => {
    await expect(page).toHaveTitle('Franchise Profit Calculator - Café WatSPEED');
    await expect(page.locator('h1')).toHaveText('Franchise Profit Calculator');
    await expect(page.locator('#nCustomers')).toBeVisible();
    await expect(page.locator('#size')).toBeVisible();
    await expect(page.locator('#cost')).toBeVisible();
    await expect(page.locator('#calculate')).toBeVisible();
    await expect(page.locator('#calculate')).toHaveText('Calculate Profit');
    await expect(page.locator('#result')).not.toBeVisible();
  });

  test('should calculate profit correctly', async ({ page }) => {
    await page.fill('#nCustomers', '100');
    await page.fill('#size', '1000');
    await page.fill('#cost', '50');
    await page.click('#calculate');

    await expect(page.locator('#result')).toBeVisible();
    await expect(page.locator('#revenue')).toHaveText('$182,500.00');
    await expect(page.locator('#expenses')).toHaveText('$100,000.00');
    await expect(page.locator('#profit')).toHaveText('$82,500.00');
  });

  test('should display negative profit when expenses exceed revenue', async ({ page }) => {
    await page.fill('#nCustomers', '0');
    await page.fill('#size', '1000');
    await page.fill('#cost', '50');
    await page.click('#calculate');

    await expect(page.locator('#profit')).toHaveText('-$100,000.00');
  });

  test('should display zero profit when all inputs are zero', async ({ page }) => {
    await page.fill('#nCustomers', '0');
    await page.fill('#size', '0');
    await page.fill('#cost', '0');
    await page.click('#calculate');

    await expect(page.locator('#profit')).toHaveText('$0.00');
    await expect(page.locator('#revenue')).toHaveText('$0.00');
    await expect(page.locator('#expenses')).toHaveText('$0.00');
  });

  test('should handle empty inputs as zero', async ({ page }) => {
    await page.click('#calculate');

    await expect(page.locator('#result')).toBeVisible();
    await expect(page.locator('#profit')).toHaveText('$0.00');
  });

  test('should display the formula section after calculating', async ({ page }) => {
    await page.fill('#nCustomers', '1');
    await page.fill('#size', '1');
    await page.fill('#cost', '1');
    await page.click('#calculate');
    await expect(page.locator('.formula')).toBeVisible();
  });
});

import { test, expect } from './fixtures';

/**
 * Seed for the Playwright Test Agents (planner / generator / healer): the starting point every generated test copies.
 * It opens the Dutch shop with the shop's own fixtures (errors fail the test, test pair in stock via global setup).
 */
test('seed', async ({ page }) => {
    await page.goto('nl/');
    await expect(page.locator('#menu-cart-icon')).toBeVisible();
});

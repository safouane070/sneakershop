import { test as base, expect, Page } from '@playwright/test';

export const PAIR = 'nl/samba-og-beige-gum.html'; // the test pair; prep.sh keeps its sizes in stock

type Fixtures = { errors: string[] };

/**
 * Every test fails on a console error, an uncaught JS error or a 4xx/5xx request it did not expect.
 * A test that expects some (the 404 page) clears or filters `errors` itself.
 */
export const test = base.extend<Fixtures>({
    errors: [async ({ page }, use) => {
        const errors: string[] = [];
        page.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load resource') && errors.push(m.text()));
        page.on('pageerror', (e) => errors.push('JS: ' + e.message));
        page.on('response', (r) => r.status() >= 400 && r.request().resourceType() !== 'document'
            && errors.push(`${r.status()} ${r.url()}`));
        await use(errors);
        expect(errors, 'console / JS / request errors').toEqual([]);
    }, { auto: true }],
});
export { expect };

/** Add the test pair in its largest size from the product page; the cart drawer must open. */
export async function addPair(page: Page) {
    await page.goto(PAIR);
    await page.locator('.swatch-option[data-swatch-type="text"]:has(input:not(:disabled))').last().click();
    await page.locator('#product-addtocart-button').click();
    await expect(page.locator('#cart-drawer[open]')).toBeVisible();
}

/** Checkout: fill the shipping step with a test address and go on to payment. */
export async function toPayment(page: Page, email = 'test@example.com') {
    await page.goto('nl/checkout/');
    await expect(page.locator('#shipping-new-address-form [name="firstname"]')).toBeVisible({ timeout: 30_000 });
    const email_ = page.locator('#customer-email');
    if (await email_.isVisible()) await email_.fill(email);
    const form = page.locator('#shipping-new-address-form');
    for (const [name, value] of [['firstname', 'Test'], ['lastname', 'Klant'], ['postcode', '1012 AB'],
        ['street[0]', 'Teststraat 1'], ['city', 'Amsterdam'], ['telephone', '0612345678']]) {
        await form.locator(`[name="${name}"]`).fill(value);
    }
    // Magento estimates shipping on change; wait for it before going on
    await page.waitForLoadState('networkidle');
    await page.locator('.action.continue').click();
    await expect(page.locator('#payment')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.payment-method._active')).toHaveCount(1);
}

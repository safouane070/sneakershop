import { test, expect, addPair, toPayment } from './fixtures';

/** Checkout (Luma child theme Sneakershop/checkout): the shop's look, the Dutch address helpers, the payment step. Places no order. */
test.describe('checkout', () => {
    test.beforeEach(async ({ page }) => {
        await addPair(page);
    });

    test('looks like the shop', async ({ page }) => {
        await page.goto('nl/checkout/');
        const email = page.locator('#customer-email');
        await expect(email).toBeVisible({ timeout: 30_000 });
        await expect(page.locator('body')).toHaveCSS('font-family', /Satoshi/);
        await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 250, 248)');
        await expect(page.locator('.action.continue')).toHaveCSS('background-color', 'rgb(22, 22, 26)');
        await expect(email).toHaveCSS('border-radius', '0px');
        expect((await email.boundingBox())!.height).toBeGreaterThanOrEqual(46);
    });

    test('summary shows the pair with its colour', async ({ page }) => {
        await page.goto('nl/checkout/');
        await expect(page.locator('.opc-block-summary .product-item-name').first()).toHaveText('Samba OG', { timeout: 30_000 });
        await expect(page.locator('.opc-block-summary')).toContainText('Beige'); // collapsed on a phone, so text, not visibility
    });

    test('Dutch postcode fills street and town', async ({ page }) => {
        await page.goto('nl/checkout/');
        const form = page.locator('#shipping-new-address-form');
        await form.locator('[name="postcode"]').fill('1012AB', { timeout: 30_000 });
        await expect(form.locator('[name="city"]')).toHaveValue('Amsterdam');
        await expect(form.locator('[name="street[0]"]')).toHaveValue(/^Stationsplein /);
    });

    test('checkout button ends with the fields', async ({ page, isMobile }) => {
        test.skip(isMobile, 'one column on a phone');
        await page.goto('nl/checkout/');
        const street = page.locator('#shipping-new-address-form [name="street[0]"]');
        await expect(street).toBeVisible({ timeout: 30_000 });
        const button = (await page.locator('#shipping-method-buttons-container button').boundingBox())!;
        const field = (await street.boundingBox())!;
        expect(Math.abs(button.x + button.width - (field.x + field.width))).toBeLessThan(2);
    });

    test('payment step: a method is chosen on arrival', async ({ page }) => {
        await toPayment(page);
        await expect(page.locator('.payment-method-title label')).not.toHaveCount(0);
    });
});

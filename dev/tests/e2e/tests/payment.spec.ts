import { test, expect, addPair, toPayment } from './fixtures';

const MAILPIT = 'https://sneakershop.ddev.site:8026/api/v1/search?query=';

/**
 * The test payment (Sneakershop_TestPay): every outcome, the way a real provider's return would go.
 * Paid -> thank-you page and the order email; failed / cancelled / unreachable -> back in the cart with a message, no email.
 */
for (const outcome of ['paid', 'failed', 'canceled', 'unavailable'] as const) {
    test(`test payment: ${outcome}`, async ({ page, request, isMobile }) => {
        test.skip(isMobile && outcome !== 'paid', 'the outcomes are the same on a phone; paid covers the phone layout');
        const email = `test+${outcome}-${Date.now()}@example.com`; // our own inbox in Mailpit
        await addPair(page);
        await toPayment(page, email);
        await page.locator('label[for="sstestpay"]').click();
        await page.locator('.payment-method._active .action.primary.checkout').click();
        await page.waitForURL('**/sstestpay/pay**', { timeout: 45_000 });
        await expect(page.locator('.ss-testpay__order')).toContainText('#');
        await expect(page.locator('.ss-testpay__order')).toContainText('129');
        await page.locator(`button[name="outcome"][value="${outcome}"]`).click();

        if (outcome === 'paid') {
            await page.waitForURL('**/checkout/onepage/success/**');
            await expect(page.locator('#maincontent')).toContainText('Bedankt, Test.');
            await expect(page.locator('#maincontent')).toContainText('Je pakket komt');
            await expect(page.locator('#maincontent .ss-btn')).toHaveCount(1);
            // the test page is closed once paid
            await page.goto('nl/sstestpay/pay/');
            await expect(page).toHaveURL(/checkout\/cart/);
        } else {
            await page.waitForURL('**/checkout/cart/**');
            await expect(page.locator('body')).toContainText(/mislukt|geannuleerd|niet bereikbaar/);
            await expect(page.locator('body')).toContainText('Samba OG'); // the pair is back in the cart
            const forged = await page.request.post('nl/sstestpay/pay/result/', { form: { outcome: 'paid' } });
            expect(forged.url(), 'a POST without form key is refused').not.toContain('/onepage/success');
        }

        // the order email goes out only once paid (TestPay holds it at place-order)
        const mails = async () => (await (await request.get(MAILPIT + encodeURIComponent(`to:"${email}"`))).json()).messages_count;
        if (outcome === 'paid') {
            await expect.poll(mails, { timeout: 20_000, message: 'one order email in Mailpit' }).toBe(1);
        } else {
            await page.waitForTimeout(4_000); // "no email" can only be checked after the time one would take to arrive
            expect(await mails(), 'no order email for an unpaid order').toBe(0);
        }
    });
}

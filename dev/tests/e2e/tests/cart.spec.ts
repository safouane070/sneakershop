import { test, expect, addPair, PAIR } from './fixtures';

/** Adding to the cart: the drawer is the confirmation, the cart page saves itself. */
test.describe('cart', () => {
    test('add to cart lands in the drawer', async ({ page }) => {
        await page.goto(PAIR);
        // position in the page, not on screen: on a phone the click scrolls down to the button
        const pageTop = () => page.locator('.ss-pdp').evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
        const top = await pageTop();
        await addPair(page);
        const button = page.locator('#product-addtocart-button');
        await expect(button).toHaveClass(/is-added/); // "Toegevoegd"
        const drawer = page.locator('#cart-drawer');
        await expect(drawer.locator('.ss-added')).toBeVisible();
        await expect(page.locator('.ss-badge.is-bump')).toHaveCount(1);
        // colour before size in the line
        const text = await drawer.innerText();
        expect(text.indexOf('Kleur')).toBeGreaterThan(-1);
        expect(text.indexOf('Kleur')).toBeLessThan(text.indexOf('Maat'));
        expect(text).toContain('Beige');
        // no "added" message bar pushing the page down
        await expect(page.locator('#messages .message:visible')).toHaveCount(0);
        expect(await pageTop(), 'nothing pushed the page down').toBe(top);
    });

    test('drawer: three new pairs that are not in the cart, close under the items', async ({ page }) => {
        await addPair(page);
        const picks = page.locator('#cart-drawer .ss-drawer-more__list > li:not([hidden])');
        await expect(page.locator('#cart-drawer .ss-drawer-more')).toBeVisible();
        await expect(picks).toHaveCount(3);
        const shown = await picks.evaluateAll((lis) => lis.map((li) => (li as HTMLElement).dataset.suggest));
        const inCart = await page.evaluate(() => (JSON.parse(localStorage['mage-cache-storage'] || '{}').cart?.items || [])
            .map((i: { product_id: number }) => String(i.product_id)));
        expect(shown.filter((id) => inCart.includes(id))).toEqual([]);
        const gap = await page.evaluate(() => {
            const more = document.querySelector('#cart-drawer .ss-drawer-more')!;
            const dl = [...document.querySelectorAll('#cart-drawer dl')].pop()!;
            return dl.getBoundingClientRect().top - more.getBoundingClientRect().bottom;
        });
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan(80);
    });

    test('cart page: free shipping, quantity saves itself', async ({ page, isMobile }) => {
        test.skip(isMobile, 'same page; the laptop run covers it');
        await addPair(page);
        await page.goto('nl/checkout/cart/');
        const summary = page.locator('.cart-summary');
        await expect(summary).toContainText('Verzending');
        await expect(summary).toContainText('Gratis');
        await expect(summary).not.toContainText('Verzendkosten berekenen');
        await expect(page.locator('[data-cart-item-update]')).toBeHidden();
        await expect(page.locator('#maincontent')).toContainText('Beige'); // colour in the line
        const qty = page.locator('input[name$="[qty]"]').first();
        await qty.fill('2');
        await qty.dispatchEvent('change');
        await page.waitForLoadState('networkidle');
        await expect(page.locator('input[name$="[qty]"]').first()).toHaveValue('2');
        await page.goto('en/checkout/cart/');
        await expect(page.locator('.cart-summary')).toContainText('Free');
    });
});

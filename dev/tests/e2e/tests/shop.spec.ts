import { test, expect, PAIR } from './fixtures';

/** The storefront (Hyvä theme Sneakershop/clean): home, menu, search, category, product page, dead ends. */

test('home: hero shoe at first paint, entrance completes, menu and meta are right', async ({ page, isMobile }) => {
    await page.goto('nl/', { waitUntil: 'commit' });
    await page.locator('.ss-hero__info').waitFor();
    await page.waitForTimeout(250);
    // the shoe (the LCP) is never invisible; name and thumbs follow in the entrance and are whole by ~1.8s
    const opacity = (sels: string[]) => page.evaluate((sels) => sels.map((s) => Number(getComputedStyle(document.querySelector(s)!).opacity)), sels);
    const early = await opacity(['.ss-hero__float img', '.ss-hero__word']);
    expect(early.every((o) => o > 0.9), `hero opacity at ~250ms: ${early}`).toBe(true);
    await page.waitForTimeout(1600);
    const late = await opacity(['.ss-hero__info', '.ss-hero__bar', '.ss-hero__thumbs']);
    expect(late.every((o) => o > 0.9), `hero opacity at ~1.8s: ${late}`).toBe(true);
    await page.waitForLoadState('networkidle');
    const html = await page.content();
    expect(html).not.toContain('See all');
    expect(html).not.toContain('Show submenu');
    const hreflang = await page.locator('link[hreflang]').evaluateAll((ls) => ls.map((l) => l.getAttribute('hreflang')));
    expect(hreflang).toEqual(expect.arrayContaining(['en', 'ar']));
    expect(hreflang).not.toContain('en-US');
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    if (isMobile) {
        await page.locator('button[aria-label="Menu openen"]').first().click();
        const sizes = await page.locator('header dialog nav li[data-level="0"] > :is(a,button)')
            .evaluateAll((es) => es.map((e) => getComputedStyle(e).fontSize));
        expect(new Set(sizes).size, 'phone menu rows one size').toBe(1);
    }
});

test('header: icons are easy to tap and nothing scrolls sideways', async ({ page, isMobile }) => {
    await page.goto('nl/');
    for (const id of ['#menu-search-icon', '#menu-cart-icon']) {
        const box = (await page.locator(id).boundingBox())!;
        expect(box.height, id).toBeGreaterThanOrEqual(isMobile ? 44 : 40);
        expect(box.width, id).toBeGreaterThanOrEqual(40);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('search: "no results" comes before the suggestions', async ({ page, isMobile }) => {
    test.skip(isMobile, 'same panel');
    await page.goto('nl/');
    await page.locator('#menu-search-icon').click();
    await page.locator('#ss-q').fill('qqzz');
    await expect(page.locator('[data-search-count]')).toBeVisible();
    const count = (await page.locator('[data-search-count]').boundingBox())!.y;
    const start = (await page.locator('[data-search-start]').boundingBox())!.y;
    expect(count).toBeLessThan(start);
});

test('filters: no one-option or category filters where they say nothing', async ({ page, isMobile }) => {
    test.skip(isMobile, 'same filters, in a drawer');
    await page.goto('nl/merken.html');
    expect((await page.locator('.ss-filters h3').allInnerTexts()).some((h) => h.startsWith('Categorie'))).toBe(false);
    await expect(page.locator('.ss-fmore').first()).toBeAttached(); // long group folded
    await page.goto('nl/merken/asics.html');
    expect((await page.locator('.ss-filters h3').allInnerTexts()).some((h) => h.startsWith('Merk'))).toBe(false);
});

test('category: first row in view, photos settle in, quick add puts a pair in the cart', async ({ page, isMobile }) => {
    await page.goto('nl/heren.html');
    if (!isMobile) expect((await page.locator('.ss-card').first().boundingBox())!.y, 'first row above the fold').toBeLessThan(700);
    await expect(page.locator('.ss-card .ss-card__media img.is-loaded').first()).toBeAttached();
    const card = page.locator('.ss-cardwrap:has(.ss-quick)').first();
    await card.scrollIntoViewIfNeeded();
    if (isMobile) {
        await card.locator('.ss-quick__open').tap();
        await expect(card.locator('.ss-quick')).toHaveClass(/is-open/);
    } else {
        await card.hover();
        await expect(card.locator('.ss-quick__panel')).toHaveCSS('opacity', '1');
    }
    await card.locator('.ss-quick__size').last().click();
    await expect(page.locator('#cart-drawer[open]')).toBeVisible();
    await expect(page.locator('#cart-drawer .ss-added')).toBeVisible();
    await expect(page).toHaveURL(/heren\.html$/); // stayed on the list
});

test('product page: size legend, folded review form, gallery', async ({ page, isMobile }) => {
    await page.goto(PAIR);
    await expect(page.locator('.ss-sizelegend .ss-sizeunit')).toHaveCount(1);
    await expect(page.locator('.ss-sizelegend [data-sizeguide-open]')).toHaveCount(1);
    await expect(page.locator('#review-form')).toBeHidden();
    await expect(page.locator('.ss-review-open')).toBeVisible();
    expect(await page.locator('.ss-specs').innerText().then((t) => t.split('Categorie').pop())).not.toContain('adidas');
    const dots = page.locator('#gallery [data-pager] > a');
    if (isMobile) {
        // 16px dots to the eye, 44px tall to the thumb
        const hits = await dots.evaluateAll((as) => as.map((a) => {
            const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
            return r.height <= 20 && a.contains(document.elementFromPoint(x, y - 20)) && a.contains(document.elementFromPoint(x, y + 20));
        }));
        expect(hits.every(Boolean), `dots: ${hits}`).toBe(true);
    } else {
        await expect(dots.first()).toHaveCSS('background-color', 'rgb(240, 239, 236)'); // thumbs on stone
    }
});

test('dead ends: search again on no results and on the 404 page', async ({ page, errors }) => {
    await page.goto('nl/catalogsearch/result/?q=xyzzy');
    await expect(page.locator('#ss-again-q')).toHaveValue('xyzzy');
    const res = await page.goto('nl/bestaat-niet');
    expect(res!.status()).toBe(404);
    errors.length = 0; // the page itself answers 404, which is right
    await expect(page.locator('#ss-again-q')).toBeVisible();
    expect((await page.locator('.ss-404').boundingBox())!.x).toBeLessThanOrEqual(40);
});

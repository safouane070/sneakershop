import { test, expect } from '@playwright/test';

/**
 * Whole-site sweep (project "sweep", ./e2e.ps1 sweep): crawl every internal page from the home pages of all store views
 * and report per page: status, console and JS errors, failed requests, broken images, sideways scrolling on a phone,
 * the basics of accessibility (alt, names, labels, one h1, lang, duplicate ids) and English left on other views.
 * Read-only: no forms, no cart. The full list goes into the report as sweep.json.
 */
const ROOT = 'https://sneakershop.ddev.site:8443/';
const VIEWS = ['nl', 'en', 'de', 'fr', 'it', 'da', 'es', 'no', 'ar'];
const PER_VIEW: Record<string, number> = { nl: 400 }; // other views: 15 pages each, the templates are the same
const START = [...VIEWS.map((v) => `${ROOT}${v}/`), `${ROOT}nl/catalogsearch/result/?q=samba`, `${ROOT}nl/checkout/cart/`];
// never follow: actions with side effects, logins, endless filter/sort/paging combinations, the 404 page's own language links
const SKIP = new RegExp('/(checkout|customer|wishlist|sales|review/product/post|newsletter|sendfriend|catalog/product_compare|'
    + 'sstestpay|paypal|multishipping|vault|contact/index/post|stores/store/redirect)\\b'
    + '|[?&](p|product_list_\\w+|limit|price|shoe_size|sneaker_brand|color\\w*|q)=|/static/|/media/');
const ENGLISH = ['Add to Cart', 'Sign In', 'Create an Account', 'Shopping Cart', 'Subtotal', 'Proceed to Checkout', 'My Account',
    'Out of stock', 'In stock', 'Sort By', 'Shop By', 'Compare Products', 'My Wish List', 'Search entire store',
    'Continue Shopping', 'Remove item', 'You have no items', 'Page Not Found'];

test('sweep: every page, every store view', async ({ browser }, testInfo) => {
    test.setTimeout(60 * 60_000);
    const laptop = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })).newPage();
    const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true, isMobile: true, hasTouch: true })).newPage();
    let cur: string[] = [];
    laptop.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load resource') && cur.push('console: ' + m.text().slice(0, 200)));
    laptop.on('pageerror', (e) => cur.push('JS: ' + e.message.slice(0, 200)));
    laptop.on('requestfailed', (r) => cur.push(`failed: ${r.failure()?.errorText} ${r.url().slice(0, 150)}`));
    laptop.on('response', (r) => r.status() >= 400 && r.request().resourceType() !== 'document' && cur.push(`${r.status()} ${r.url().slice(0, 150)}`));
    phone.on('pageerror', (e) => cur.push('JS (phone): ' + e.message.slice(0, 200)));

    const report: Record<string, string[]> = {};
    const queue = [...START], seen = new Set(START), perView: Record<string, number> = {};
    while (queue.length) {
        const url = queue.shift()!;
        const view = new URL(url).pathname.split('/')[1];
        if ((perView[view] = (perView[view] || 0) + 1) > (PER_VIEW[view] ?? 15)) continue;
        cur = [];
        const res = await laptop.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }).catch((e) => (cur.push('crash: ' + e.message.slice(0, 150)), null));
        if (!res) { report[url] = cur; continue; }
        if (res.status() >= 400) cur.push(`status ${res.status()}`);
        await laptop.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); // wake lazy images
        await laptop.waitForTimeout(400);
        const info = await laptop.evaluate((english) => {
            const issues: string[] = [];
            const visible = (e: Element) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
            const h1 = [...document.querySelectorAll('h1')].filter(visible).length;
            if (h1 !== 1) issues.push(`h1 count ${h1}`);
            if (!document.documentElement.lang) issues.push('no html lang');
            if (!document.title.trim()) issues.push('no title');
            for (const i of [...document.images]) {
                if (i.complete && i.currentSrc && i.naturalWidth === 0) issues.push('broken image ' + i.currentSrc.slice(0, 120));
                if (!i.hasAttribute('alt')) issues.push('img without alt ' + (i.currentSrc || i.src).slice(0, 120));
            }
            const named = (e: Element) => (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.getAttribute('title') || e.textContent || '').trim()
                || [...e.querySelectorAll('img[alt], svg title')].some((x) => (x.getAttribute('alt') || x.textContent || '').trim());
            for (const e of [...document.querySelectorAll('a[href], button')].filter((e) => visible(e) && !named(e))) issues.push('no name: ' + e.outerHTML.slice(0, 120));
            for (const i of [...document.querySelectorAll<HTMLInputElement>('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea')]
                .filter((i) => visible(i) && !(i.labels && i.labels.length) && !i.getAttribute('aria-label') && !i.getAttribute('aria-labelledby') && !i.title)) {
                issues.push('no label: ' + i.outerHTML.slice(0, 120));
            }
            const ids: Record<string, number> = {};
            document.querySelectorAll('[id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; });
            for (const [id, n] of Object.entries(ids)) if (n > 1) issues.push('duplicate id ' + id);
            const view = location.pathname.split('/')[1]; // the final URL: a store switch lands on another view
            if (view !== 'en') {
                const text = document.body.innerText;
                for (const w of english) if (new RegExp('\\b' + w + '\\b').test(text)) issues.push('English: ' + w);
            }
            return { issues, links: [...document.querySelectorAll('a[href]')].map((a) => (a as HTMLAnchorElement).href) };
        }, ENGLISH);
        cur.push(...info.issues);
        for (const link of info.links) {
            const u = link.split('#')[0];
            if (u.startsWith(ROOT) && !SKIP.test(u) && !seen.has(u)) { seen.add(u); queue.push(u); }
        }
        await phone.goto(url, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => cur.push('crash (phone)'));
        const sideways = await phone.evaluate(() => {
            const w = document.documentElement.clientWidth;
            if (document.documentElement.scrollWidth <= w + 1) return null;
            return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1 && getComputedStyle(e).position !== 'fixed')
                .slice(0, 3).map((e) => `${e.tagName}.${String((e as HTMLElement).className).slice(0, 50)}`).join(', ');
        }).catch(() => null);
        if (sideways) cur.push('scrolls sideways on a phone: ' + sideways);
        report[url] = cur;
    }

    await testInfo.attach('sweep.json', { body: JSON.stringify(report, null, 1), contentType: 'application/json' });
    // one line per kind of problem, with how many pages and one example
    const kinds: Record<string, string[]> = {};
    for (const [url, issues] of Object.entries(report)) for (const i of new Set(issues)) (kinds[i] ||= []).push(url);
    const summary = Object.entries(kinds).sort((a, b) => b[1].length - a[1].length).map(([k, us]) => `[${us.length}x] ${k}\n    e.g. ${us[0]}`);
    console.log(`${Object.keys(report).length} pages checked`);
    expect(summary, `${Object.keys(report).length} pages checked`).toEqual([]);
});

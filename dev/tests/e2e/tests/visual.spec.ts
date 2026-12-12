import { test, expect, PAIR } from './fixtures';

/**
 * Visual comparison: every key page against its approved screenshot (tests/visual.spec.ts-snapshots/).
 * A change in look fails the test and the report shows old, new and the difference side by side.
 * Meant to change? Approve the new look with: ./e2e.ps1 approve
 * Parts that differ on every visit (the order cut-off countdown, the rotating hero) are masked or paused.
 */
const PAGES: [string, string][] = [
    ['home', 'nl/'],
    ['category', 'nl/heren.html'],
    ['product', PAIR],
    ['no-results', 'nl/catalogsearch/result/?q=xyzzy'],
    ['404', 'nl/bestaat-niet'],
];

// reduced motion: the home hero then stays on its first pair instead of turning every 6s
test.use({ reducedMotion: 'reduce' });

for (const [name, url] of PAGES) {
    test(`look: ${name}`, async ({ page, errors }) => {
        await page.goto(url);
        await page.waitForLoadState('networkidle');
        if (name === '404') errors.length = 0;
        // lazy photos and the photo fade-in: scroll through once, then back to the top
        await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
            window.scrollTo(0, 0);
        });
        await page.waitForLoadState('networkidle');
        await expect(page).toHaveScreenshot(`${name}.png`, {
            fullPage: true,
            mask: [page.locator('[data-ship]')], // "Bestel binnen 49 min": different every minute
        });
    });
}

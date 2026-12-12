import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests for the local shop (DDEV). Run from Windows with ./e2e.ps1 (see README.md).
 * Every test runs on a laptop and on a phone, unless it says it is for one of them.
 */
export default defineConfig({
    testDir: './tests',
    globalSetup: './global-setup.ts',
    timeout: 90_000,
    expect: { timeout: 15_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' } },
    retries: 1, // one retry for a cold page after a rebuild; a test that only passes on retry is marked "flaky" in the report
    workers: 1, // one browser at a time: the laptop has little memory to spare
    reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
    use: {
        baseURL: 'https://sneakershop.ddev.site:8443/',
        ignoreHTTPSErrors: true, // the local DDEV certificate only
        trace: 'retain-on-failure', // open with: ./e2e.ps1 show-trace test-results/<test>/trace.zip
        screenshot: 'only-on-failure',
        locale: 'nl-NL',
        timezoneId: 'Europe/Amsterdam',
    },
    projects: [
        { name: 'laptop', testIgnore: /sweep/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
        { name: 'phone', testIgnore: /sweep/, use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
        // the long crawl (15-20 min) on its own: ./e2e.ps1 sweep
        { name: 'sweep', testMatch: /sweep\.spec/, use: { ...devices['Desktop Chrome'] } },
    ],
});

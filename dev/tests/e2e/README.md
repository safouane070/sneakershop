# End-to-end tests (Playwright Test)

Runs from **Windows PowerShell** (Node 22 and the browsers are on Windows; the shop runs in DDEV/WSL).
Open PowerShell in this folder (`dev/tests/e2e`) and use `./e2e.ps1`.
`npm`/`npx` do not work from this folder (cmd.exe refuses `\\wsl.localhost` paths); `e2e.ps1` calls Playwright with `node`.

| Command | What it does |
|---|---|
| `./e2e.ps1` | Fast suite on laptop (1440) and phone (390): cart, checkout, test payment + order email, quick add, a11y, look. ~10 min |
| `./e2e.ps1 sweep` | Crawls every page of every store view: errors, broken images, sideways scroll, a11y basics, leftover English. ~20 min |
| `./e2e.ps1 all` | Both |
| `./e2e.ps1 report` | Opens the HTML report of the last run (failed tests have a screenshot and a trace) |
| `./e2e.ps1 ui` | UI mode: pick tests, watch them run, step back and forth through every action |
| `./e2e.ps1 codegen` | Opens the shop; you click, Playwright writes the test code |
| `./e2e.ps1 approve` | The look changed on purpose: save the current screenshots as the new reference |
| `./e2e.ps1 lighthouse` | Speed, SEO, accessibility scores of 4 pages, with limits (`lighthouserc.json`); report in `lighthouse-report/` |
| `./e2e.ps1 tests/cart.spec.ts --project=phone` | Anything else goes straight to `playwright test` |

## What is where

- `tests/fixtures.ts`: every test fails on a console error, JS error or failed request; `addPair()` and `toPayment()`.
- `global-setup.ts` + `prep.sh`: before each run the test pair (Samba OG Beige, `SN-003-*`) is topped up to 50 salable per size,
  because every paid test order reserves one. Size 39 stays sold out on purpose. Skip with `$env:E2E_SKIP_PREP=1`.
- `tests/payment.spec.ts`: all four test-payment outcomes; asks **Mailpit** (`https://sneakershop.ddev.site:8026`) whether the
  order email went out (paid: one; failed / cancelled / unreachable: none).
- `tests/a11y.spec.ts`: axe-core, WCAG 2.1 A + AA, one page of each template.
- `tests/visual.spec.ts`: screenshot comparison; references in `tests/visual.spec.ts-snapshots/`.
- `tests/sweep.spec.ts`: the crawler; the full list per page is attached to the report as `sweep.json`.
- Test orders are real orders in the local database (numbers keep rising); nothing leaves the machine except the
  postcode lookup at PDOK in the checkout test.

## Light on the laptop

- One browser at a time (`workers: 1`). Run the fast suite, the sweep and Lighthouse one after another, never together.
- WSL/Docker is capped at 4 GB in `%UserProfile%\.wslconfig` (unused memory goes back to Windows).
- OpenSearch Dashboards is off (`.ddev/docker-compose.no-dashboards.yaml`); search itself works.
- Magento cron is off (`.ddev/web-build/magento.cron`). Run it by hand: `ddev exec bin/magento cron:run`.
  `prep.sh` does what the tests need from it (sold-out sizes, stock).
- Lighthouse: the search results page is noindex on purpose, so its SEO score is not checked.

## Test Agents (AI that writes and repairs tests)

`.claude/agents/` holds Playwright's three agents, `.mcp.json` the server they use. Start Claude Code **in this folder**, then:

- *planner*: "Use playwright-test-planner: make a test plan for a guest buying two pairs and removing one" -> `specs/*.md`
- *generator*: "Use playwright-test-generator on specs/<plan>.md" -> new tests in `tests/`
- *healer*: "Use playwright-test-healer: fix the failing tests" -> it runs them, looks at the page, repairs selectors and waits

Every agent starts from `tests/seed.spec.ts`. After updating Playwright, regenerate them:
`node node_modules/playwright/cli.js init-agents --loop=claude`, then put the `node ... --config` form back in `.mcp.json`
(the generated `cmd /c npx` form cannot start from a `\\wsl.localhost` folder).

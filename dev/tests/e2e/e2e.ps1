<#
  Runs the shop's end-to-end tests from Windows (Node and the browsers live on Windows; the shop runs in DDEV/WSL).
  npm/npx cannot run from a \\wsl.localhost folder (cmd.exe refuses UNC paths), so this calls Playwright with node directly.

  ./e2e.ps1                 fast tests, laptop + phone (flows, checkout, payment + email, a11y, look)   ~10 min
  ./e2e.ps1 sweep           crawl every page of every store view                                      ~20 min
  ./e2e.ps1 all             both
  ./e2e.ps1 approve         accept the current look as the new reference screenshots
  ./e2e.ps1 report          open the HTML report of the last run
  ./e2e.ps1 ui              Playwright's UI mode: pick tests, watch them run, time-travel through each step
  ./e2e.ps1 codegen         click through the shop; Playwright writes the test code for you
  ./e2e.ps1 lighthouse      speed / SEO / accessibility scores with limits (lighthouserc.json)
  ./e2e.ps1 show-trace <zip> open one failed test's trace
  Anything else is passed to "playwright test", e.g.: ./e2e.ps1 tests/cart.spec.ts --project=phone
#>
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$pw = 'node_modules/playwright/cli.js'
$fast = @('--project=laptop', '--project=phone')
switch ($args[0]) {
    $null        { node $pw test @fast }
    'sweep'      { node $pw test --project=sweep }
    'all'        { node $pw test }
    'approve'    { node $pw test tests/visual.spec.ts @fast --update-snapshots }
    'report'     { node $pw show-report playwright-report }
    'ui'         { node $pw test --ui }
    'codegen'    { node $pw codegen --ignore-https-errors https://sneakershop.ddev.site:8443/nl/ }
    'lighthouse' { node node_modules/@lhci/cli/src/cli.js autorun }
    'show-trace' { node $pw show-trace $args[1] }
    default      { node $pw test @args }
}
exit $LASTEXITCODE

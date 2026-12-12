import { execFileSync } from 'node:child_process';

/** Before every run: top the test pair's stock back up (prep.sh), so earlier test orders can never make a run fail. */
export default function globalSetup() {
    if (process.env.E2E_SKIP_PREP) return;
    const out = execFileSync('wsl', ['-d', 'Ubuntu-24.04', '--', 'bash', '-l', '-c', '~/sneakershop/dev/tests/e2e/prep.sh'],
        { encoding: 'utf8', timeout: 180_000 });
    if (!/SN-003-46 salable [1-9]/.test(out)) {
        throw new Error('prep.sh did not leave the test pair salable:\n' + out);
    }
}

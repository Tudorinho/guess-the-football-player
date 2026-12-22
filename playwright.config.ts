import { defineConfig, devices } from '@playwright/test';

// Tests the exported files, served from a sub-path like on GitHub Pages. Run `npm run export` first.
export default defineConfig({
    testDir: 'e2e',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    reporter: process.env.CI ? [['list'], ['github']] : 'list',
    use: {
        baseURL: 'http://localhost:4173/guess-the-football-player/',
        timezoneId: 'Europe/Bucharest',
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
        { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
    ],
    webServer: {
        command: 'npm run serve:export',
        url: 'http://localhost:4173/guess-the-football-player/',
        reuseExistingServer: !process.env.CI,
    },
});

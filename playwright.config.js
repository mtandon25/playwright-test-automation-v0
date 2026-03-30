// @ts-check
const {defineConfig, devices} = require('@playwright/test');

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * @see https://playwright.dev/docs/test-configuration
 * @type {import('@playwright/test').PlaywrightTestConfig}
 */
module.exports = defineConfig({
    testDir: './tests',
    /* Maximum time one test can run for. */
    timeout: 60000,
    expect: {
        /**
         * Maximum time expect() should wait for the condition to be met.
         * For example in `await expect(locator).toHaveText();`
         */
        timeout: 60000
    },

    /* Run tests in files in parallel */
    // fullyParallel: true,
    /* Fail the build on CI if you accidentally left test.only in the source code. */
    forbidOnly: !!process.env.CI,
    /* Retry on CI only */
    retries: process.env.CI ? 2 : 0,
    // retries: 1,
    /* Opt out of parallel tests on CI. */
    workers: process.env.CI ? 1 : undefined,
    /* Reporter to use. See https://playwright.dev/docs/test-reporters */
    reporter: 'html',
    /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
    use: {
        /* Maximum time each action such as `click()` can take. Defaults to 0 (no limit). */
        /* Base URL to use in actions like `await page.goto('/')`. */
        // baseURL: 'http://localhost:3000',
        video: 'retain-on-failure',
        /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
        trace: 'on-first-retry',
    },

    /* Configure projects for major browsers */
    projects: [
        {
            name: 'chromium',
            use: {headless: true, screenshot: 'only-on-failure', ...devices['Desktop Chrome']},
        },

        {
            name: 'firefox',
            use: {
                headless: true, screenshot: 'only-on-failure', ...devices['Desktop Firefox'],
            },
        },

        {
            name: 'webkit',
            use: {
                headless: true, screenshot: 'only-on-failure', ...devices['Desktop Safari'],
            },
        },
        {
            name: 'edge',
            use: {
                headless: true, screenshot: 'only-on-failure', channel: 'msedge',
            },
        },
        {
            name: 'chrome',
            use: {
                headless: true, screenshot: 'only-on-failure', channel: 'chrome',
            },
        },
        /* Test against mobile viewports. */
        {
            name: 'chrome_mobile',
            use: {
                headless: true, screenshot: 'only-on-failure', ...devices['Pixel 5'],
            },
        },
        {
            name: 'safari_mobile',
            use: {
                headless: true, screenshot: 'only-on-failure', ...devices['iPhone 12'],
            },
        },
    ],

    /* Folder for test artifacts such as screenshots, videos, traces, etc. */
    outputDir: 'test-results/',
});


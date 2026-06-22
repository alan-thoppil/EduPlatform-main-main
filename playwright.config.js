import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,

  reporter: [
    ['list'],                          // Shows live pass/fail in terminal
    ['html', { open: 'never' }]        // Generates beautiful HTML report in playwright-report/
  ],

  use: {
    baseURL: 'http://localhost:5173',
    screenshot: 'only-on-failure',     // Auto-screenshots on every failure
    video: 'retain-on-failure',        // Records video of failed tests
    headless: false,                   // Keep browser visible so you can watch
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});

import { defineConfig, devices } from '@playwright/test';

const PORT = process.env.PORT ?? '3000';

const chromium = {
  channel: 'chromium',
  launchOptions: {
    // CI machines have no graphics chip, so the engine draws in software there.
    args: [
      '--enable-unsafe-webgpu',
      ...(process.env.CI ? ['--use-webgpu-adapter=swiftshader'] : []),
    ],
  },
};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'line',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: 'chromium', use: chromium },
    { name: 'phone-chromium', use: { ...devices['Pixel 7'], ...chromium } },
    // CI's Linux builds of these have no WebGPU, so the painting never moves there.
    ...(process.env.CI
      ? []
      : [
          {
            name: 'firefox',
            // Without a window, Firefox has no WebGPU.
            use: { browserName: 'firefox' as const, headless: false },
          },
          { name: 'webkit', use: { browserName: 'webkit' as const } },
          { name: 'phone-webkit', use: devices['iPhone 15'] },
        ]),
  ],
  webServer: {
    command: 'node tests/serve.mjs',
    env: { PORT },
    url: `http://localhost:${PORT}/en`,
    reuseExistingServer: false, // An old one would send an earlier build’s headers.
  },
});

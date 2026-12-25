import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'line',
  use: {
    baseURL: 'http://localhost:3000',
    channel: 'chromium',
    launchOptions: {
      // CI machines have no graphics chip, so the engine draws in software there.
      args: [
        '--enable-unsafe-webgpu',
        ...(process.env.CI ? ['--use-webgpu-adapter=swiftshader'] : []),
      ],
    },
  },
  webServer: {
    command: 'node tests/serve.mjs',
    url: 'http://localhost:3000/en',
    reuseExistingServer: false, // An old one would send an earlier build’s headers.
  },
});

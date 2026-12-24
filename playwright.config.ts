import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
process.env.LV_TEST_PASSWORD ||= randomBytes(24).toString('hex')
const baseURL = 'http://127.0.0.1:3100'
export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 65000,
  expect: { timeout: 18000 },
  retries: 0,
  use: {
    baseURL,
    actionTimeout: 18000,
    viewport: { width: 900, height: 640 },
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath:
        !process.env.CI && existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
      args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
    },
  },
  webServer: {
    command: 'node scripts/test-server.mjs',
    url: baseURL + '/profile',
    timeout: 65000,
    reuseExistingServer: false,
  },
})

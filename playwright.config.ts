// El robot de pruebas juega con la versión compilada.
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  use: {
    baseURL: 'http://localhost:5181',
    viewport: { width: 1440, height: 900 },
    channel: process.env.PW_CHROME ? undefined : 'chrome',
    launchOptions: { executablePath: process.env.PW_CHROME },
  },
  webServer: { command: 'npm run preview', url: 'http://localhost:5181', reuseExistingServer: true },
})

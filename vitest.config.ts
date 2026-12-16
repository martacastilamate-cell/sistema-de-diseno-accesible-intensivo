import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'

// Ejecuta las historias (play + axe) en un Chromium real: `npm test`.
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        plugins: [react(), storybookTest({ configDir: '.storybook' })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            connectTimeout: 300_000,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
          testTimeout: 60_000,
          setupFiles: ['.storybook/vitest.setup.ts'],
        },
      },
    ],
  },
})

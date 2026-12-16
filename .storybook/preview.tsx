import { definePreview } from '@storybook/react-vite'
import addonDocs from '@storybook/addon-docs'
import addonA11y from '@storybook/addon-a11y'
// Lato de Figma, servida desde el propio Storybook (sin peticiones a Google). Lato no tiene peso 600: se usa 700.
import '@fontsource/lato/400.css'
import '@fontsource/lato/700.css'
import '../src/tokens/tokens.css'

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
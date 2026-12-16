import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  site: 'https://www.pulsarpoint.com',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  integrations: [sitemap({ filter: (url) => !url.endsWith('/404') })],
  vite: { build: { assetsInlineLimit: 0 }, plugins: [tailwindcss()] },
})

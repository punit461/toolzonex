import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

// Fully static. `format: 'file'` writes dist/tip-screen.html, which Cloudflare
// Pages serves at /tip-screen (and 308s /tip-screen.html and /tip-screen/ to it),
// so the canonical URLs carry no trailing slash.
export default defineConfig({
  site: 'https://screens.toolzonex.com',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [preact()],
  devToolbar: { enabled: false },
  // Stop Vite walking up to the main site's postcss.config.mjs (Tailwind),
  // which this site does not use and whose plugins are not installed here.
  vite: { css: { postcss: { plugins: [] } } },
});

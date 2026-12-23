import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://pxn-ai.github.io',
  output: 'static',
  integrations: [react()],
  build: { inlineStylesheets: 'never' },
});

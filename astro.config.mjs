// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site: process.env.SITE_URL || 'https://example.github.io',
  base,
  trailingSlash: 'ignore',
  integrations: [react()],
  markdown: { remarkPlugins: [remarkMath], rehypePlugins: [[rehypeKatex, { strict: false }]] },
  vite: { plugins: [tailwindcss()] },
});

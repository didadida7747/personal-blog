// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Tailwind v4 通过 Vite 插件接入 Astro（旧版用的 @astrojs/tailwind 已废弃）
  vite: {
    plugins: [tailwindcss()],
  },
});

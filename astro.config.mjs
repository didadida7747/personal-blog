// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // GitHub Pages 项目站点：部署在 https://didadida7747.github.io/personal-blog/
  // site 是最终访问域名，base 是子路径——两者必须和真实部署位置一致，
  // 否则所有以 / 开头的站内链接、样式、脚本都会 404
  site: 'https://didadida7747.github.io',
  base: '/personal-blog',
  // Tailwind v4 通过 Vite 插件接入 Astro（旧版用的 @astrojs/tailwind 已废弃）
  vite: {
    plugins: [tailwindcss()],
  },
  // 注：实测 Astro 7.3.1 的原生 Markdown 管线会忽略 markdown.shikiConfig
  // （换 dracula / themes 双主题都不生效），代码块固定使用内置的
  // github-dark 主题。它高亮正常，且在亮/暗两种页面模式下都可读，
  // 等后续 Astro 版本修复后再配置亮/暗双主题。
});

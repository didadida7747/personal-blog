// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// 多平台部署自适应：
// - GitHub Actions 构建 GitHub Pages 项目站点时，自动使用子路径 /personal-blog
// - Vercel / Cloudflare Pages / 阿里云 ECS / 本地开发时，自动使用根路径 /
const isGitHubPages =
  process.env.DEPLOY_TARGET === 'gh-pages' ||
  (process.env.GITHUB_ACTIONS === 'true' && process.env.DEPLOY_TARGET !== 'root');

const siteUrl = isGitHubPages
  ? 'https://didadida7747.github.io'
  : process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.CF_PAGES_URL || 'https://didadida7747.github.io');

// https://astro.build/config
export default defineConfig({
  site: siteUrl,
  base: isGitHubPages ? '/personal-blog' : '/',
  // Tailwind v4 通过 Vite 插件接入 Astro
  vite: {
    plugins: [tailwindcss()],
  },
});

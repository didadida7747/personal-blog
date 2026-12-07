// 站内链接与静态资源路径拼接：
// 同时兼容 GitHub Pages 子路径（/personal-blog）与 Vercel / Cloudflare Pages / ECS 根路径（/）
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function getSiteRoot(site: URL | string | undefined): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return new URL(`${base}/`, site ?? 'https://didadida7747.github.io').href;
}

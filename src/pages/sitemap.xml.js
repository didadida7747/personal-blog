import { getPublishedPosts } from '../utils/blog';

// sitemap：给搜索引擎的站点地图，构建时生成 /sitemap.xml
export async function GET(context) {
  const posts = await getPublishedPosts();
  // BASE_URL 是 base 路径（/personal-blog）；必须补上尾斜杠，
  // 否则 new URL('blog/x', '…/personal-blog') 会把 personal-blog 当文件名替换掉
  const siteRoot = new URL(import.meta.env.BASE_URL + '/', context.site).href;

  const staticPages = ['', 'blog/', 'about/', 'projects/', 'now/'];
  const paths = [...staticPages, ...posts.map((post) => `blog/${post.id}/`)];

  const urls = paths
    .map(
      (path) =>
        `  <url><loc>${new URL(path, siteRoot).href}</loc><changefreq>weekly</changefreq></url>`
    )
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
}

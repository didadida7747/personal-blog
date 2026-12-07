import { getPublishedPosts } from '../utils/blog';
import { getSiteRoot } from '../utils/url';

// sitemap：给搜索引擎的站点地图，构建时生成 /sitemap.xml
export async function GET(context) {
  const posts = await getPublishedPosts();
  const siteRoot = getSiteRoot(context.site);

  const staticPages = ['', 'lab/', 'blog/', 'about/', 'projects/', 'now/'];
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

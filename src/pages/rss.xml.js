import rss from '@astrojs/rss';
import { getPublishedPosts } from '../utils/blog';
import { getSiteRoot } from '../utils/url';

// RSS 订阅源：构建时生成 /rss.xml
export async function GET(context) {
  const posts = await getPublishedPosts();
  const siteRoot = getSiteRoot(context.site);

  return rss({
    title: '欢欢的博客',
    description: 'Nobody，不止于此。一个大二 CS 学生的前端学习博客。',
    site: siteRoot,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      // 自己拼绝对地址：@astrojs/rss 对相对链接的拼接不含 base 前缀
      link: new URL(`blog/${post.id}/`, siteRoot).href,
    })),
    customData: '<language>zh-cn</language>',
  });
}

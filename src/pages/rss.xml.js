import rss from '@astrojs/rss';
import { getPublishedPosts } from '../utils/blog';

// RSS 订阅源：构建时生成 /rss.xml
export async function GET(context) {
  const posts = await getPublishedPosts();
  // BASE_URL 是 base 路径（/personal-blog）；必须补上尾斜杠，
  // 否则 new URL('blog/x', '…/personal-blog') 会把 personal-blog 当文件名替换掉
  const siteRoot = new URL(import.meta.env.BASE_URL + '/', context.site).href;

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

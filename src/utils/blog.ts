// 全站的文章读取入口：所有页面都从这里拿文章，保证「草稿/定时发布」规则只有一份
import { getCollection } from 'astro:content';

// import.meta.env.DEV 为 true 表示正在跑 npm run dev（本地开发）
// 本地开发时显示全部文章（包括草稿和未到期的），方便预览；
// 构建产物（线上）则隐藏草稿和还没到发布时间的文章
const isDev = import.meta.env.DEV;

export async function getPublishedPosts() {
  const all = await getCollection('blog');
  const now = Date.now();
  return all
    .filter((post) => {
      if (isDev) return true; // 开发环境：全部可见
      if (post.data.draft) return false; // 草稿：线上隐藏
      if (post.data.pubDate.valueOf() > now) return false; // 定时文章：到点才上线
      return true;
    })
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

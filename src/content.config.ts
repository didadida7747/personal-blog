// Content Collections 的「模式定义」：规定每篇文章的 frontmatter 必须长什么样。
// 写错字段名的 .md 会在构建时报错——相当于给数据配了一个校验器。
// 注意：新版 Astro 里 z 要从 astro/zod 导入（旧版是从 astro:content 导入的）
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  // 从 src/content/blog/ 收集所有 .md 文件
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(), // 自动把 "2026-09-05" 这类字符串转成 Date
    description: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false), // 草稿：本地可见，线上隐藏
  }),
});

export const collections = { blog };

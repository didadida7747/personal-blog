---
title: 这是一篇草稿（线上看不到我）
pubDate: 2026-09-07
description: 演示草稿功能：draft 设为 true 的文章只在本地开发时可见。
tags: [测试]
draft: true
---

写这篇文章是为了验证草稿功能。

- 在本地跑 `npm run dev` 时，它出现在文章列表里（方便你继续写）；
- 构建上线后，它被 `src/utils/blog.ts` 的过滤规则挡住，读者看不到；
- 写完想发布时，把 frontmatter 里的 `draft: true` 删掉即可。

同理，`pubDate` 写成未来日期的文章会在「到期当天」才出现在线上——这就是定时发布。

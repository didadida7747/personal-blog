# LEARNING.md — 这个项目教会我的东西

## 概念清单（按 Phase）

**Phase 0 脚手架**

- npm / package.json / node_modules / package-lock.json：依赖从哪来、版本怎么锁死
- Astro 组件模型：`.astro` 文件 = frontmatter（逻辑）+ 模板（HTML）
- 文件即路由：`src/pages/` 下的文件名直接决定 URL
- Tailwind v4 CSS-first：`@import "tailwindcss"` + `@theme`，没有 tailwind.config.js
- git init / add / commit / .gitignore

**Phase 1 布局**

- Layout 组件与 Props：BaseLayout 是「接收参数的壳」，`<slot />` 是内容插入口
- Tailwind 工具类：原子化 CSS，class 名即样式

**Phase 2 文章系统**

- Content Collections：`src/content.config.ts` 用 zod 定义集合 schema
- glob loader：从文件系统收集 `.md`，文件名自动成为 `id`
- `getCollection()`：读取、排序、`slice` 取最新

**Phase 3 详情页**

- 动态路由 `[id].astro` + `getStaticPaths`：一条路由生成 N 个静态页面
- `render(entry)`：把 Markdown 变成可直接使用的 `<Content />` 组件
- 全局 `.prose` 排版类：Markdown 渲染的元素拿不到 Astro 的 scoped 属性，必须用全局样式
- Shiki：Astro 内置代码高亮，零配置可用

**Phase 4 暗色模式**

- `@custom-variant dark`：把 `dark:` 变体绑定到 `.dark` 类而非系统媒体查询
- 防闪烁：`<head>` 里的 `is:inline` 脚本在首帧绘制前决定主题
- localStorage 记住手动选择，系统偏好作默认值

**Phase 5 构建部署**

- `npm run dev`（源码热更新）vs `npm run build`（产物）vs `npm run preview`（预览产物）
- Lighthouse 四个维度分别检查什么

## 踩过的坑（重要！）

1. **Astro 7 里 `z` 要从 `astro/zod` 导入**（旧教程从 `astro:content` 导入）——集合直接加载失败，页面不报错、只有 WARN。
2. **`content.config.ts` 改动不会触发热重载**——必须重启 dev 服务器。
3. **Astro 7 的 dev 服务器是常驻进程**——杀掉 npm 外壳它还活着占着端口，用 `npx astro dev stop` 停。
4. **详情页路由要用 `[id].astro` + `params.id`**——旧写法 `[slug].astro` 在新版下路由注册不上（404）。
5. **Astro 7.3.1 原生 Markdown 管线忽略 `markdown.shikiConfig`**（实测换 dracula、配双主题都无效），代码块固定内置 github-dark 主题。
6. **中文项目路径 + GBK 终端**：Git Bash 显示中文乱码多数只是显示问题；但中文路径是潜在雷区，下个项目用纯英文路径。
7. **GitHub 直连不通**：git 配置了只对 github.com 生效的代理（`http.https://github.com.proxy`），push 前需要开着代理。

## 最值得重读的 3 个文件

1. `src/layouts/BaseLayout.astro` —— 组件、Props、slot、暗色防闪烁脚本，全站最核心的骨架。
2. `src/content.config.ts` + `src/pages/blog/[id].astro` —— Content Collections 从「定义数据格式」到「一条路由生成 N 个页面」的完整链路。
3. `src/styles/global.css` —— Tailwind v4 的 CSS-first 配置、`@custom-variant`、`.prose` 中文排版规则。

## 二期待办（本期不实现）

- [ ] giscus 评论系统（基于 GitHub Discussions）
- [ ] Pagefind 全文搜索（构建后生成静态索引）
- [ ] 标签页 / 归档页（按 tags、按年份）
- [ ] Now / Uses 页面
- [ ] RSS 订阅（@astrojs/rss）
- [ ] AI 摘要
- [ ] 「和博客聊天」RAG 功能
- [ ] 等 Astro 修复后配置 Shiki 亮/暗双主题
- [ ] 把占位信息换成真实资料（about.astro 的 GitHub 链接、BaseLayout 的站名等）

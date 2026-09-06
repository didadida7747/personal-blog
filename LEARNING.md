# LEARNING.md — 个人博客项目学习复盘

> 复盘日期：2026-09-07 ｜ 导师视角：资深前端工程师
> 项目矩阵：**学习版** `personal-blog`（手写新粗野主义，已上线）｜**成熟版** `mizuki-blog`（Mizuki 主题，已上线）｜**水墨版** `ink-blog`（手写水墨风，仅存仓库未部署）
> 本文档基于本次协作的完整对话上下文写成，是你要重读的第一份材料。

---

## 1. 技术栈总览

> 逐项回答三个问题：解决什么问题？本项目为什么选它？常见替代方案与取舍是什么？

### 1.1 Astro v7.3.1 —— 静态站点生成器（SSG，Static Site Generation：构建时把页面预渲染成纯 HTML 文件的服务器框架）

- **解决什么**：把「写组件」变成「生成静态网页」。浏览器拿到的就是 HTML+CSS，几乎没有 JavaScript，所以快。
- **为什么用它**：博客以阅读为主，不需要复杂交互；Astro 默认零 JS 输出，天然满足「加载快」的目标。它还有三个我们重度依赖的能力：文件路由（File-based Routing：`src/pages/` 下的文件路径直接变成 URL）、内容集合（Content Collections：把 Markdown 文件夹变成带类型校验的「数据库」）、内置代码高亮（Shiki）。
- **替代方案与取舍**：
  - **Next.js / Nuxt**：功能更强（服务端渲染、全栈能力），但对纯内容博客是杀鸡用牛刀，且默认带运行时 JS，加载更慢，概念量对初学者不友好。
  - **Hexo / Hugo / Jekyll**：老牌博客生成器，配置即用但定制要学模板语言（非组件思维），对「学前端」目标帮助小。
  - **WordPress**：动态站点，要服务器要数据库，运维成本高，性能天然吃亏。
- **本项目的坑**：Astro 7 是很新的大版本，网上教程（包括它自己上一版的文档）大量过时——z 的导入位置变了、`[slug].astro` 写法失效、原生 Markdown 管线忽略 `shikiConfig`。教训：**新版本项目，一切以官方当前文档为准，教程只当线索**。

### 1.2 Tailwind CSS v4.3.3 —— 原子化 CSS 框架（Utility-First CSS：把样式拆成一个个只做一件事的类名，直接拼在 HTML 上）

- **解决什么**：不用手写 CSS 文件、不用起类名，`class="text-xl font-bold"` 直接描述样式。
- **为什么用它**：v4 是 CSS-first 配置（配置就写在 CSS 里，不再需要 `tailwind.config.js`），与 Astro 的官方集成只要一个 Vite 插件；配合 `@theme` 定义设计令牌（Design Token：把颜色/字体收敛成变量），换主题只改一处。
- **替代方案与取舍**：
  - **手写原生 CSS**：学习价值最高，但大型页面里类名组织、复用、防冲突全靠自己。
  - **CSS Modules / styled-components**：组件级隔离，适合重交互应用；对静态博客属于额外抽象。
  - **Bootstrap 等组件库**：快，但「长得像 Bootstrap」，且覆盖默认样式很痛苦。
- **本项目用法**：`@theme` 定义颜色令牌（`cream / accent / paper / ink`）、`@utility` 自定义硬阴影、`@custom-variant dark` 把暗色模式从「跟随系统」改为「跟随 `.dark` 类」。

### 1.3 npm + package-lock.json —— 包管理器（Package Manager：自动下载和管理项目依赖的工具）与锁文件（Lockfile：把每个依赖的精确版本钉死的清单）

- **解决什么**：声明「我依赖哪些库」，并保证任何机器上装出来的版本完全一致。
- **为什么用它**：文档指定；Astro 官方生态对 npm 支持最省心。
- **替代方案**：**pnpm**（本项目 Mizuki 版被迫使用——主题用 `preinstall` 钩子强制 `only-allow pnpm`；优点是磁盘省、安装快）、**yarn**（定位与 npm 类似）。取舍核心：同一项目**锁文件和包管理器必须配套**，npm 的 `package-lock.json` 和 pnpm 的 `pnpm-lock.yaml` 不通用。
- **经验**：Mizuki 版 CI 里 pnpm 11 要求 Node ≥ 22.5（依赖 `node:sqlite` 模块），**包管理器大版本和 Node 大版本是有兼容矩阵的**，升级任何一个前先查。

### 1.4 Git + GitHub —— 版本控制（Version Control：给代码拍快照、可随时回退的系统）与代码托管平台

- **解决什么**：Git 管本机的历史（commit 快照、分支）；GitHub 提供远程仓库、PR 协作、以及本项目的部署来源。
- **关键实践**：小步提交、提交信息说清「做了什么」；`.gitignore` 确保 `node_modules/`、`dist/` 永不入库。
- **本项目的坑**：Windows 下 `core.autocrlf` 会反复提示 `LF will be replaced by CRLF`（换行符在仓库与磁盘间自动转换），无害但吵——可以加 `.gitattributes` 统一（见第 5 节建议）。

### 1.5 GitHub Pages + GitHub Actions —— 静态托管与 CI/CD（Continuous Integration / Continuous Deployment：推送代码后自动构建、测试、发布的流水线）

- **解决什么**：`git push` 之后，什么都不用做，网站自动更新。
- **本项目两种部署模式（重要对比）**：
  | 模式 | 用在 | 原理 | 优点 | 缺点 |
  |---|---|---|---|---|
  | **Actions 原生** | 学习版、水墨版 | CI 构建 dist → `actions/deploy-pages` 直接发布 | 不经过 Jekyll，`_astro/` 天然可用 | 需在仓库设置里把 Source 设为 GitHub Actions |
  | **分支模式** | Mizuki 版 | CI 构建 dist → 推到 `pages` 分支 → GitHub 从该分支发布 | 产物可审查、可回退 | **默认要过一遍 Jekyll**（会忽略 `_astro/` 这类下划线目录，必须放 `.nojekyll`）；发布有延迟 |
- **替代方案**：**Cloudflare Pages / Vercel**（对国内访问通常更稳、带预览环境，但多一个账号和平台绑定）、**Netlify**（同类）。取舍：GitHub Pages 零额外账号、和仓库一体；缺点是国内访问速度一般、无自定义响应头能力。

### 1.6 Shiki（Astro 内置）—— 语法高亮（Syntax Highlighting：给代码块上色的库）

- **解决什么**：Markdown 里的代码块按语言着色。
- **为什么用它**：Astro 内置、零配置、构建期完成（浏览器零成本）。
- **坑**：Astro 7.3.1 的原生 Markdown 管线**忽略 `markdown.shikiConfig`**（实测换 dracula、配双主题都无效），代码块固定内置 github-dark。这是版本缺陷，等修复后再配亮/暗双主题。

### 1.7 Zod（经 `astro/zod`）—— 模式校验库（Schema Validation：给数据定义「必须长什么样」的规则，不合格就报错）

- **解决什么**：Content Collections 的 frontmatter（文章头部的元数据块）写错字段时，**构建期直接报错**，而不是线上白屏。
- **替代方案**：不校验（裸奔，错误延迟到用户面前）；手写 if 校验（啰嗦）。Zod 是 Astro 内置依赖，零成本。

### 1.8 Node.js v24 LTS —— JavaScript 运行时（Runtime：让 JS 能脱离浏览器跑起来的环境）

- 所有构建工具（Astro/Vite/pnpm）都跑在它上面。经验：**大版本可以新，但 CI 和本地的 Node 版本必须显式对齐**（我们踩过 runner 默认 Node 20 的坑）。

### 1.9 第三方主题：Mizuki（LyraVoid/Mizuki，Apache 2.0）

- 成熟版直接采用。**取舍记录在案**：主题=几千行读不完的代码+一堆新依赖（Svelte、Pagefind、Expressive Code…），换来的是功能全开；学习版坚持手写，换来的是每行可读。**两种策略没有对错，但要清楚自己买的是什么、付的是什么。**

### 1.10 周边工具链

- **Git Credential Manager（GCM）**：Windows 凭证管理器，存储 GitHub 授权令牌（Token：一段代表你身份的密文）。`git credential fill` 可以编程读取——我们用它实现了零交互建仓部署。
- **GitHub REST API**：用 `curl` 直接调接口建仓库、开启 Pages、轮询 CI 状态——比网页点按可自动化得多。
- **代理（Clash，端口 7897）**：GitHub 直连不通的环境下，`git config http.https://github.com.proxy` 只对 GitHub 生效地配代理，不影响其他 git 操作。

---

## 2. 架构与数据流

### 2.1 一次请求的完整旅程（以学习版 `https://didadida7747.github.io/personal-blog/blog/why-astro/` 为例）

**先看「构建期」（你 push 之后发生的事）——网页其实在这一步就已经生成了：**

```
git push main
  └→ GitHub Actions 触发 .github/workflows/deploy.yml
       └→ withastro/action 安装依赖、执行 npm run build
            └→ astro build（由 astro.config.mjs 驱动：site/base 路径、Tailwind 插件）
                 ├→ 扫描 src/pages/ 建路由表：
                 │    index.astro        → /
                 │    blog/index.astro   → /blog/
                 │    blog/[id].astro    → 为每篇文章生成一条（见 getStaticPaths）
                 │    about.astro        → /about/
                 ├→ blog/[id].astro 的 getStaticPaths() 调 getCollection('blog')
                 │    └→ src/content.config.ts 的 glob loader 收集 src/content/blog/*.md
                 │         └→ zod schema 逐篇校验 frontmatter（不合格→构建失败）
                 ├→ render(post) 把 Markdown → HTML（代码块经 Shiki 着色）
                 ├→ BaseLayout.astro 包壳（<head> 注入防闪烁脚本、CSS 链接）
                 └→ 产出 dist/（6 个纯 HTML + 带 hash 的 CSS/JS）
       └→ actions/deploy-pages 把 dist 发布到 GitHub Pages CDN
```

**再看「运行期」（用户浏览器里发生的事）：**

```
用户访问 /blog/why-astro/
  └→ CDN 边缘节点直接返回预构建好的 HTML（无服务器计算、无数据库查询）
       └→ 浏览器解析 <head>：
            ① 内联主题脚本（is:inline，不打包）立即执行：
               localStorage 有手动选择？→ 用它
               没有？→ 读系统 prefers-color-scheme
               → 给 <html> 加/不加 .dark 类（首帧绘制前完成，杜绝闪烁）
            ② 并行下载 CSS（/personal-blog/_astro/*.css，文件名带 hash 利于缓存）
       └→ 页面可交互。唯一的 JS 是底部一小段：给 #theme-toggle 按钮挂点击事件。
```

**一句话总结**：**重活全部在构建期干完，运行期只是「发文件」**——这就是静态站点性能分数拉满的根本原因。

### 2.2 目录结构与其职责（学习版）

```
E:\a-个人博客\
├── astro.config.mjs        # 项目总配置：site/base 路径、Tailwind 插件
├── package.json            # 依赖清单与快捷命令（npm run dev/build/preview）
├── package-lock.json       # 依赖精确版本锁（必须入库）
├── .gitignore              # node_modules/ dist/ 等永不入库
├── public/                 # 原样复制的静态资源（favicon.svg）
├── dist/                   # 构建产物（不入库，CI 每次现做）
└── src/                    # 所有源码
    ├── content.config.ts   # ★ 内容集合的 schema 定义（数据入口的守门员）
    ├── content/blog/       # 文章本体（.md 文件，文件名 = URL 中的 id）
    ├── styles/global.css   # Tailwind 入口 + 设计令牌 + .prose 排版
    ├── layouts/
    │   └── BaseLayout.astro # 全站壳：header/footer/防闪烁脚本/主题切换
    ├── components/
    │   └── PostCard.astro   # 可复用的文章卡片（props 进、卡片出）
    └── pages/               # ★ 文件即路由
        ├── index.astro      # 首页
        ├── about.astro      # /about/
        └── blog/
            ├── index.astro  # /blog/ 列表（按年分组）
            └── [id].astro   # /blog/<id>/ 详情（动态路由模板）
```

**为什么这样组织**：`pages/` 由 Astro 约定死（框架靠它生成路由）；`layouts/` 与 `components/` 的区别是「壳 vs 零件」——BaseLayout 被所有页面套用，PostCard 被首页复用；内容（`content/`）与表现（`pages/`）分离，换设计不用动文章。

---

## 3. 核心代码精读

> 挑了 5 段全项目最值得吃透的代码。假设你只懂基础语法，逐步拆。

### 3.1 防主题闪烁的内联脚本（`src/layouts/BaseLayout.astro`）

```html
<head>
    ...
    <script is:inline>
      (() => {
        const saved = localStorage.getItem('theme');
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (saved === 'dark' || (!saved && systemDark)) {
          document.documentElement.classList.add('dark');
        }
      })();
    </script>
</head>
```

**在做什么**：网页开始画第一帧之前，决定用亮色还是暗色——用户手动选过（存于 localStorage，浏览器提供的本地键值存储）就听用户的；没选过就问系统偏好。

**为什么这样写**：`<head>` 里的脚本会在**渲染任何像素之前**同步执行。如果把它放到页面底部，暗色用户会先看到一帧白底再变黑——这就是「闪烁」（FOUC，Flash of Incorrect Content/Style：页面短暂显示错误状态）。`is:inline` 告诉 Astro 不要把这个脚本拿去打包（打包后的脚本会延迟执行，同样会闪）。

**更常见的写法**：很多教程用两套 CSS + `media="prefers-color-scheme"`，但那样无法「手动切换并记住」；也有框架用 `<Script strategy="beforeInteractive">`，本质相同。你要记住的核心是：**凡是要在首帧前生效的逻辑，必须内联在 head 里同步跑**。

### 3.2 内容集合的守门员（`src/content.config.ts`）

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(), // 自动把 "2026-09-05" 转成 Date 对象
    description: z.string(),
    tags: z.array(z.string()).default([]),
  }),
});
export const collections = { blog };
```

**在做什么**：声明「blog 集合 = `src/content/blog/` 下所有 `.md`，每篇必须有 title/pubDate/description，tags 可省略」。`z.coerce.date()` 还顺手做了类型转换——frontmatter 里写的是字符串日期，读出来直接是 Date。

**为什么这样写**：没有它，你哪天手滑把 `pubDate` 拼成 `data`，文章会静默消失或渲染空白；有了它，**构建当场报错并指出哪篇哪行**。这叫「把错误赶到最早能发现的时刻」（Fail Fast）。

**更常见的写法**：很多老教程把 `z` 从 `astro:content` 导入——Astro 7 已改为 `astro/zod`，这也是我们踩的第一个坑。

### 3.3 一条路由变 N 个页面（`src/pages/blog/[id].astro`）

```astro
---
export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map((post) => ({
    params: { id: post.id }, // 决定 URL：/blog/<id>/
    props: { post },         // 传给页面模板的数据
  }));
}
const { post } = Astro.props;
const { Content } = await render(post);
---
<BaseLayout title={post.data.title} ...>
  <h1>{post.data.title}</h1>
  <Content />
</BaseLayout>
```

**在做什么**：`[id].astro` 是「路由模板」。构建期 Astro 调用 `getStaticPaths()`，它返回几条记录就生成几个页面——3 篇文章就产出 `/blog/why-astro/`、`/blog/cpp-to-frontend/`、`/blog/dev-env/` 三个 HTML。`params` 决定 URL 长什么样；`props` 是塞给这个页面的「构造参数」。`render(post)` 把 Markdown 编译成可以直接写在模板里的 `<Content />` 组件。

**为什么这样写**：这就是静态博客的全部魔法——**写一次模板，N 篇文章各得一个页面**，且全部是构建期完成的纯 HTML。

**踩坑变体**：老教程写 `[slug].astro` + `params.slug`，在 Astro 7 下路由直接注册不上（404）。参数名本身无所谓，但新版文档约定用 `id`——再次强调以当前文档为准。

### 3.4 一行 CSS 变量反转整个暗色模式（`src/styles/global.css`）

```css
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-paper: #f5f1e4;
  --color-ink: #26231d;
  ...
}
.dark {
  --color-paper: #191813;
  --color-ink: #d9d3c2;
}
```

**在做什么**：第一行把 Tailwind 的 `dark:` 前缀从默认的「跟随系统」改成「跟随 `<html>` 上的 `.dark` 类」——这样手动切换按钮才有意义。后面是水墨版的令牌：所有颜色都是 CSS 变量（CSS Variable：可在运行时改值的样式变量），`.dark` 里把它们整体换掉。

**为什么这样写**：`bg-paper`、`border-ink` 这些类编译后引用的是变量，所以**切换 `.dark` 类 = 全站换血**，一个元素的样式都不用重写。配套的教训是 `--color-accent-ink`（黄底上的固定深色文字）：黄底不跟着反转，如果用它上面的文字也跟着反转变米白，暗色下就是「黄底米白字」看不清——**反转体系里永远要给「不反转的元素」留固定令牌**。

### 3.5 子路径部署的链接前缀（`withBase()`）

```ts
const withBase = (p: string) => `${import.meta.env.BASE_URL}${p}`;
// 使用：<a href={withBase('/blog/')}>
```

**在做什么**：站点部署在 `github.io/mizuki-blog/`（而非域名根）时，所有站内链接、资源引用都要带上 `/mizuki-blog` 前缀。`import.meta.env.BASE_URL` 是 Astro 注入的环境变量，值就是配置里的 `base`。

**为什么这样写**：直接写死 `/blog/` 在本地和根路径部署没问题，一挪到子路径全站 404。用 `withBase()` 包装后，**部署位置变了只改 `astro.config.mjs` 一处**。

**更常见的写法**：Astro 官方没有自动重写链接的机制（只有实验特性），社区通行做法就是这种手写帮助函数，或使用 `<a href={`${import.meta.env.BASE_URL}/blog/`}>` 原地拼接。原则一致：**base 只在一处定义，链接全部经过它**。

---

## 4. 难点与踩坑记录

> 格式：问题 → 根本原因 → 解决方案 → 预防。⭐ = 该技术栈的经典坑，几乎人人会踩。

| # | 问题 | 根本原因 | 解决方案 | 以后如何预防 |
|---|---|---|---|---|
| 1 | `npm create astro` 下载模板失败（ECONNRESET / ConnectTimeout github.com:443） | 网络环境直连 GitHub 被阻断；`create-astro` 的模板托管在 GitHub 上 | 手工按官方 minimal 模板写出等价文件，依赖照常走 npm（npm 仓库可达） | 环境里 GitHub 不可达时，凡「从 GitHub 拉东西」的步骤都要预备 B 方案；给 git 配 `http.https://github.com.proxy` |
| 2 ⭐ | Content Collections 加载失败，仅 WARN「collection does not exist」，页面不报错 | Astro 7 把 `z` 的导出位置从 `astro:content` 挪到了 `astro/zod`，照旧教程写=配置文件加载失败 | `import { z } from 'astro/zod'` | 升级大版本后，**所有 import 路径都要对官方文档复核**；看到「只有 WARN 没有报错」不要放过 |
| 3 ⭐ | 改了 `content.config.ts` 但集合还是旧的 | 内容配置变更**不触发热更新**（Hot Reload：改代码浏览器自动刷新的机制） | 重启 dev 服务器 | 记住边界：页面/样式改动热更新，**配置文件改动要重启** |
| 4 | 端口 4321 被占，新 dev 服务器起不来 | Astro 7 的 dev 服务器是常驻进程，杀掉 npm 外壳它还活着 | `npx astro dev stop` | 用「能杀干净」的方式停服务（Ctrl+C 或 astro dev stop），别只杀终端任务 |
| 5 ⭐ | 文章详情页 404，列表页却正常 | 旧教程的 `[slug].astro` + `params.slug` 在 Astro 7 下路由注册不上 | 官方写法 `[id].astro` + `params: { id: post.id }` | 动态路由不生效时，先用 `getStaticPaths` 里 console.log 确认 paths 生成，再核对文件名与参数名 |
| 6 | `shikiConfig` 配置被无视（换主题、双主题均无效） | Astro 7.3.1 原生 Markdown 管线未实现该配置读取（实验证实） | 接受内置 github-dark 主题；已记入待办等官方修复 | 对「配置写了但没生效」做对照实验（换个显眼的值试试），确认是产品缺陷后绕过并记录 |
| 7 ⭐ | Mizuki CI 的 `nodeVersion` 参数被静默忽略 → runner 用 Node 20 → pnpm 11 崩溃（`node:sqlite` 需 ≥22.5） | 正确参数名是 `node-version`（kebab-case）；**拼错不报错，只是被忽略** | 改为 `node-version: 24` | CI 的 Action 参数从官方 README 复制，不要凭记忆敲；失败先看「步骤是否真的收到参数」 |
| 8 ⭐ | Mizuki 部署运行「失败但没有任何 job、没有日志」，手动触发还 422 | `deploy.yml` 里的 `env:` 块全被注释（空映射），GitHub Actions 的 YAML 解析器判整个文件无效 | 删掉空 `env:` 块 | 空壳运行（completed/failure + 无 job）= 工作流文件本身有问题，直接检查 YAML；拷贝模板时删干净占位注释 |
| 9 ⭐ | 分支式 GitHub Pages 上全部 `_astro/` 资源 404，页面卡在加载动画 | 分支模式默认跑 **Jekyll**（GitHub Pages 内置的静态站点生成器），Jekyll 忽略一切下划线开头的目录 | 提交空的 `.nojekyll` 文件（Astro 的 dist 不自带） | 用分支式 Pages 部署带 `_` 目录的产物，`.nojekyll` 是标配；Actions 原生模式无此问题 |
| 10 | curl 发带中文的 JSON 报「Problems parsing JSON」 | Git Bash 终端是 GBK 代码页，中文参数被转坏 | 用 Write 工具写 UTF-8 文件，`curl -d @file.json` | 非交互终端传中文，一律走文件；ASCII 能表达的就别用中文 |
| 11 | 验证脚本 grep 中文标题全部失配，`/blog/` 被改写成 `E:/git/Git/blog/` | Git Bash 的 MSYS 层会改写以 `/` 开头的参数（路径转换），中文经过终端编码也失真 | 用 ASCII 的 slug（如 `blog/why-astro/`）做断言 | 自动化验证用 ASCII 锚点（URL、类名、id），别依赖终端里的中文匹配 |
| 12 | 反复出现 `LF will be replaced by CRLF` 警告 | Windows git 默认 `core.autocrlf=true`，提交时 CRLF→LF、检出时反向 | 无需处理；介意就加 `.gitattributes` 统一 | 知道它无害即可；团队项目用 `.gitattributes` 一劳永逸 |
| 13 | 终端里中文输出变乱码（如「锲炴枩」） | 终端 GBK 代码页解码 UTF-8 字节 | 无需处理，数据本身没坏；网页有 `<meta charset="utf-8">` 正常 | 分辨「显示乱码」和「数据损坏」：换 UTF-8 终端（如 Windows Terminal）即可根治 |
| 14 | 学习版首页占位文章链接点了 404（Phase 1 期间） | 占位数据指向尚不存在的 `/blog/` 路由 | Phase 2 落地真实路由后自然修复 | 分期开发时，占位链接要么注掉要么明知会 404；别让「临时」变成「忘了」 |

---

## 5. 安全与工程规范检查

> 以资深工程师视角对三个仓库做的一次体检。✅=已达标 ⚠️=建议改进。

### 5.1 密钥与凭证 ✅（有一处长期项）
- ✅ 全部代码仓库**没有发现任何密钥/令牌**硬编码；Mizuki 的 B 站 SESSDATA 警告注释保留为注释，未填值。
- ✅ 部署时用的本机凭证（GCM 存储的 GitHub OAuth 令牌）只在 shell 变量里瞬态使用，输出做了脱敏，未写入任何文件。
- ⚠️ **建议**：GCM 的令牌权限较宽（repo/gist/workflow）。习惯养成后可换成 GitHub Fine-grained PAT（细粒度个人令牌，可限定「仅某仓库、仅 Contents 读写」），并在用不到时吊销。
- ⚠️ **长期项（重要）**：你的 git 邮箱是真实 QQ 邮箱，且**三个公开仓库的提交历史里都能看到**——这会收到垃圾邮件。建议：GitHub → Settings → Emails → 勾选 *Keep my email addresses private*，拿到形如 `12345678+didadida7747@users.noreply.github.com` 的隐私邮箱，然后 `git config --global user.email "<隐私邮箱>"`。历史提交不用重写，从现在起即可。

### 5.2 输入校验 ✅
- 静态站点无用户输入面（没有表单、没有服务端），唯一「输入」是文章 frontmatter——已被 zod schema 全量校验 ✅。
- 二期上 giscus 评论后要重新评估：评论内容由 GitHub Discussions 托管，但需要防垃圾评论（giscus 可要求登录+ moderated 配置）。

### 5.3 依赖管理 ⚠️
- ✅ 三个仓库的锁文件都入库（`package-lock.json` / `pnpm-lock.yaml`），构建可复现。
- ⚠️ Mizuki 仓库 Dependabot 已经在开升级 PR（我们看到了 npm_and_yarn 的运行记录）——**别无视它们**：每周花 5 分钟审一遍、合并小版本升级，是防供应链事故最便宜的手段。
- ⚠️ Mizuki 工作流用 `pnpm install --no-frozen-lockfile`（允许锁文件被微调）——为了配合 pnpm 版本漂移可理解，但可复现性弱；正式项目建议锁定。
- ⚠️ 建议给 GitHub 账号开**两步验证（2FA，Two-Factor Authentication：登录除密码外再要一个动态码）**——你的仓库现在就是你的生产环境。

### 5.4 部署配置 ✅（两处备忘）
- ✅ 工作流权限收敛（`permissions: contents: read, pages: write`），符合最小权限原则。
- ✅ 三个站点都是纯静态、无服务器面，攻击面天然小。
- ⚠️ 备忘：Mizuki dist 里的 `_headers` 文件是 Cloudflare Pages 的响应头配置语法，**GitHub Pages 不认它**（惰性存在）。若未来迁 Cloudflare Pages 它才会生效。
- ⚠️ 备忘：学习版 Lighthouse 四项 100 分（改版前实测；改版未复测，结构未变预计持平）。以后加了字体/图片记得复测。

### 5.5 工程规范 ⚠️
- ⚠️ `withBase()`、`fmtDate()` 在多个文件里复制粘贴——量少可忍，超过 3 处就该抽到 `src/utils/`。
- ⚠️ 学习版/水墨版没有 lint（代码风格检查器）与 `astro check`（类型检查）进 CI——Mizuki 有（biome + lint workflow），值得抄。
- ⚠️ CRLF 噪音：加一个 `.gitattributes`（`* text=auto eol=lf`）终结警告。

---

## 6. 优化空间与练手方向

### 6.1 如果重写一遍（按维度）

**性能**
- 学习版无 sitemap.xml / robots.txt（不影响 Lighthouse 分，但利于搜索引擎收录）→ `@astrojs/sitemap` 官方集成一行搞定。
- Mizuki 版首屏要拉 ~6MB 自定义字体 → 可改 `siteConfig.font.mode: "system"` 或做字体子集化（Subset：只保留实际用到的字符）。
- 以后插图必须走 `astro:assets`（自动转 WebP + 尺寸占位，防布局跳动 CLS）。

**可维护性**
- 抽 `src/utils/site.ts`：`withBase` / `fmtDate` / 字数统计集中一处。
- 学习版补 CI：`astro check`（类型）+ build，红灯不许合并。
- 三个项目都有 `sm:` 断点散落——若继续迭代，考虑把「手机横排/桌面竖排」这类模式抽成小组件。
- 给学习版加 `.gitattributes` 终结换行符警告。

**用户体验**
- 404 页面（三个站都用着 GitHub 默认的丑 404）。
- 文章页「上一篇 / 下一篇」导航。
- 社交分享卡片（Open Graph：分享到聊天软件时显示的标题+缩略图标签）。
- Mizuki 版把演示文章清掉、换成真实内容，并审一遍各功能页（友链/项目页目前是演示数据）。

### 6.2 练习题（在本项目上继续开发，按难度升序）

1. **入门：给学习版做一个 404 页面**（预估 1 小时）
   - 新建 `src/pages/404.astro`，套 BaseLayout，写一段「此路不通」+ 返回首页链接。
   - 验收：访问任意不存在的路径显示它；`npm run build` 产出 `dist/404.html`。
   - 会练到：文件路由、BaseLayout 复用。
2. **进阶：文章页「上一篇 / 下一篇」**（预估 2 小时）
   - 在 `[id].astro` 的 `getStaticPaths` 里，把排序后的数组也传进 `props`（当前文章的前一个/后一个），页面底部渲染两条链接。
   - 验收：详情页底部可来回翻，首尾文章对应方向不显示。
   - 会练到：`getStaticPaths` 的 props 传复杂数据、数组索引边界处理。
3. **挑战：给学习版加标签归档页 `/tags/[tag].astro`**（预估半天）
   - `getStaticPaths` 返回「每个 tag 一条记录」，`props` 带该 tag 下的全部文章；导航加「标签」入口（记得用 `withBase`）。
   - 验收：点文章页任一标签进入列表页；每个标签一个独立 URL。
   - 会练到：一模板多参数的动态路由（难度高于 `[id]`）、集合数据的分组与去重。
   - 提示：`[...new Set(posts.flatMap(p => p.data.tags))]` 可以拿到去重后的标签数组——查一下 `flatMap` 和 `Set` 是什么。

---

## 7. Prompt 复盘（你给 AI 下指令的艺术）

### 7.1 效果好的提示词及原因

- **最初的需求文档**：「目标/环境/技术栈/设计/协作规则/路线图/验收标准」七段式，还写明了协作规则（先复述再动手、报错要解释）。它让后面几十轮对话几乎不需要重新对齐方向。**好的需求 = 范围 + 约束 + 验收标准，一次给全。**
- **「我还想要那种水墨风的，在生成一个版本；这个版本生成出来放仓库里，先不用，可以吗？可以的话生成吧」**：一句话里有对象（水墨风新版本）、动作（生成入库）、边界（先不用/不上线），还带条件确认。这是本次**信息密度最高的一条**。
- **「那你为什么不能像 hengxue 一样，他都是直接布置好的啊」**：看似抱怨，实际是高质量的质疑——它逼我去查「hengxue 到底怎么部署的」，从而发现本机已存凭证，实现了零交互部署。**敢于质疑 AI 的方案，经常能逼出更优解。**
- **「我想要这种ui界面[截图]」**：一张截图胜过千字描述。视觉需求给参照物是最经济的表达。

### 7.2 造成误解/返工的提示词及原因

- **「放到e盘这个吧」**：口头推翻了文档里的硬约束（D 盘）。没有错，但**约束变更没有被显式标记为「变更」**，靠我复述才确认。若写成「需求变更：项目路径从 D 盘改为 E:\a-个人博客」，零歧义。
- **「可以的话，你放到这个仓库也行啊」**：授权建立在一个错误前提上（以为两个网址属于一个仓库，且不知道那个仓库里有你的知识库）。幸好你用了「可以的话」的条件句，且我核对了仓库内容——**授权之前先确认前提，否则一句好意可能变成覆盖事故**。
- **「优化一下手机界面的ui」**（本次最含糊）：当时有三个站点，没说优化哪个、按什么标准优化、改完要不要部署。我按「两个手写版都优化 + 学习版上线」处理了——结果不差，但那是猜的。**对象不明 + 标准不明 + 交付方式不明，是含糊提示词的三件套。**

### 7.3 写需求提示词的五条通用原则

1. **一次说清「对象 + 动作 + 边界」**：改哪个东西、做什么、做到哪里为止（水墨版那条是范文）。
2. **约束变更要显式声明**：推翻自己之前的要求时，写明「变更：原来的 X 改为 Y」，防止双方各记各的版本。
3. **授权建立在核实过的事实上**：说「可以」之前，确认前提为真；不确定就先问「是不是」再授权。
4. **视觉需求给参照物**：截图、链接、甚至「类似 XX 网站那种」都远强于形容词。
5. **验收标准随指令一起给**：「改成什么样算完成」写在需求里，AI 的自检就有了靶子。

### 7.4 最差一条的示范改写

原句：**「优化一下手机界面的ui」**

改写示范：
> 请优化**学习版（personal-blog）**的手机端（375px 宽）体验，重点是：① 首页从打开到看到第一篇文章的滑动距离；② 文章卡片在小屏上的信息密度。保持新粗野主义风格不变，桌面端效果不能回退。改完分别在 375px 和 1280px 截图给我对比，确认没问题后部署上线；水墨版和 Mizuki 版这次不用动。

对比：对象明确（只动学习版）、标准明确（两个可测量的痛点）、边界明确（风格不变、桌面不回退、其他版本不动）、交付明确（截图对比 + 部署）。长度只多了三行，返工风险归零。

---

## 8. 检验（先作答，我再批改）

### 概念题

**Q1（动态路由）**：`src/pages/blog/[id].astro` 这个文件是如何变成 `/blog/why-astro/`、`/blog/cpp-to-frontend/` 等多个页面的？请说明 `getStaticPaths()` 返回值里 `params` 和 `props` 各自的职责，以及 `render(post)` 返回的 `<Content />` 是什么。

**Q2（暗色模式与 FOUC）**：主题判断脚本为什么必须写在 `<head>` 里并用 `is:inline`？如果把它挪到 `</body>` 前并用普通打包 `<script>`，暗色用户打开页面会看到什么现象？为什么？

**Q3（两种部署模式）**：Mizuki 版的 CI 构建成功后网站却一片空白、所有 `_astro/` 资源 404，而学习版用几乎同构的流程一切正常。请说出两者部署模式的差异，以及导致该差异的那个关键文件的名字和作用。

### 动手题

**Q4（props 传复杂数据）**：给学习版文章详情页加「上一篇 / 下一篇」。要求：在 `getStaticPaths` 中让每篇文章的 `props` 额外带上 `prev` 和 `next`（排序后相邻文章的 `{ id, title }`，没有则为 `null`）；页面底部渲染两条链接，没有对应文章就不渲染该侧。写出你改动后的 `getStaticPaths` 完整代码和页面底部的模板片段。
（提示：先 `sort` 好再 `map`；注意首尾文章的边界。）

**Q5（多参数动态路由）**：给水墨版加标签页 `/tags/[tag]/`。要求：为每个出现的 tag 生成一个页面，列出该 tag 下所有文章（复用 PostCard）；`/tags/` 索引页列出全部标签；导航栏加入口（记得 `withBase`）。写出新增文件的完整 `getStaticPaths`。
（提示：`[...new Set(posts.flatMap(p => p.data.tags))]` 得到去重标签数组；`props` 可以直接带过滤好的文章数组。）

> 答完后把答案发给我，我逐题批改讲解。

---

## 附：二期待办（沿袭原清单）

- [ ] giscus 评论（基于 GitHub Discussions）
- [ ] Pagefind 全文搜索（学习版）
- [ ] RSS（`@astrojs/rss`，注意先征得同意再加依赖）
- [ ] 标签/归档页（学习版）、Now/Uses 页
- [ ] AI 摘要、「和博客聊天」RAG
- [ ] Astro 修复 `shikiConfig` 后配置亮/暗双主题
- [ ] 三个仓库补 `.gitattributes`；学习版 CI 补 `astro check`
- [ ] Mizuki 版清 demo 内容、换真实数据；提交历史邮箱换成 GitHub 隐私邮箱

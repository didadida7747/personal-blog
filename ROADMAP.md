# ROADMAP.md — 前端学习路线图（以本项目为教材）

> 制定日期：2026-09-07 ｜ 使用方法：每进入一个阶段，先读「锚点文件」，再补「知识清单」，最后完成「实战任务」并对照「验收标准」。
> 原则：**由易到难、以做代学、每学一个知识点就在自己的代码里找到它的影子。**

---

## 〇、你的现状评估（起点在哪）

**已经具备（本项目亲手做过的）**：
- 搭建并部署了三个真实站点（GitHub Actions 自动化、两种部署模式）
- 会用 Astro 组件/Props/动态路由/内容集合、Tailwind v4 设计令牌
- 写过真实的浏览器脚本（暗色切换、复制按钮、滚动高亮）
- 接触过异步数据（构建期 fetch GitHub API + 失败兜底）
- 基础 Git 工作流（分支、提交、push 触发部署）

**明显的窟窿（下一步要补的）**：
- **JavaScript 系统基础薄弱**——项目里的 JS 都是「照着模式写」的，还缺乏系统理解（闭包、原型、事件循环、Promise 原理）
- **CSS 底层原理欠账**——Tailwind 是「用类名描述样式」，但盒模型、层叠上下文、Flex/Grid 的底层规则需要专门补
- 没写过测试、没接触过 TypeScript、没用过主流框架（React/Vue）
- 异步只到「会调 fetch」，没到「理解事件循环」

**结论**：你不是从零开始，而是从「半山腰」开始——下面的路线就是从半山腰继续登顶的路线。

---

## 一、学习路线总图

```
L0 工具与环境（已完成 ✓）
      │
L1 HTML 语义与结构 ──────→ 锚点：BaseLayout.astro / 各页面模板
      │
L2 CSS 底层原理（补课）──→ 锚点：global.css / PostCard.astro / 横幅 SVG
      │
L3 JavaScript 核心 ──────→ 锚点：BaseLayout 切换脚本 / 复制按钮 / PostCard 渲染
      │
L4 异步与数据 ──────────→ 锚点：utils/github.ts / rss.xml.js / sitemap.xml.js
      │
L5 组件化与框架思维 ────→ 锚点：PostCard.astro / [id].astro / 对比学 React
      │
L6 工程化与质量 ────────→ 锚点：.github/workflows / Mizuki 的 biome+测试
      │
L7 上线强化（性能/SEO/无障碍）→ 锚点：Lighthouse 100 的做法 / sitemap / OG 标签
      │
L8 毕业项目（TypeScript / React 重构 / RAG 问答）
```

每层不是「学完才走」：L1-L3 可以并行推进，L4 之后逐层深入。

---

## 二、分阶段详细纲要

### L1 HTML 语义与结构（难度 ★，1 周）

- **目标**：不看参考能徒手写出一个语义正确的页面骨架；明白「为什么用 header/nav/article 而不是全用 div」。
- **锚点文件**：`src/layouts/BaseLayout.astro`、`src/pages/index.astro`
- **知识清单**：
  - 文档结构：`<!doctype html>`、`<html lang>`、`<head>` 与 `<meta>`（你已经用过 viewport/description/OG 标签）
  - 语义化标签：header、nav、main、article、aside、footer、section（本项目每个都在用）
  - 链接与路径：绝对路径 vs 相对路径（**你踩过的 base 前缀坑就是这里的知识**）
  - 无障碍入门：alt、aria-label（你在主题切换按钮上写过 `aria-label`）
- **实战任务**：关掉所有参考，从空白文件手写一个「博客文章页」骨架；然后和 `[id].astro` 对比，找出差距。
- **验收标准**：能回答「div 和 section 的区别」「为什么导航要用 nav」；手写骨架通过 W3C 校验器。
- **资源**：MDN HTML 教程（中文版有）

### L2 CSS 底层原理——补课（难度 ★★，2 周，与 L3 并行）

- **目标**：Tailwind 类名背后的 CSS 原理全部打通；能不借助 Tailwind 手写等价样式。
- **锚点文件**：`src/styles/global.css`、`src/components/PostCard.astro`、`src/pages/index.astro` 的横幅 SVG
- **知识清单**：
  - 盒模型（Box Model）：content/padding/border/margin——PostCard 的 `p-4 border-2` 就是活教材
  - Flexbox：`flex items-center justify-between gap-4`——文章卡片标题行的对齐
  - Grid：首页 `lg:grid-cols-[300px_minmax(0,1fr)]`——侧栏布局
  - 层叠与优先级（Specificity）：为什么 `hover:bg-accent` 能覆盖 `bg-paper`
  - 响应式：移动优先 + 断点（`sm:` `lg:` 的正确心智模型——手机优化那次你用过）
  - 定位：`absolute` + `sticky`——卡片箭头按钮和 TOC 侧栏
  - CSS 变量与主题：`.dark` 反转令牌的机制
- **实战任务**：**纯手写 CSS（禁用 Tailwind）复刻 PostCard 卡片**，包括 hover 效果和暗色模式；然后回答「Tailwind 帮你省了什么、没省什么」。
- **验收标准**：手写版视觉一致；能解释每个声明对应 Tailwind 的哪个类。
- **资源**：MDN CSS、Flexbox/Grid 可视化教程（搜索 "flexbox froggy" 游戏通关）

### L3 JavaScript 核心（难度 ★★★，3-4 周，最关键的一层）

- **目标**：把「照着模式写」升级为「理解原理后的自觉书写」。这是你目前**最大也最值得投入**的窟窿。
- **锚点文件**（全是你自己的代码！）：
  - `BaseLayout.astro` 的主题切换脚本：DOM 查询、事件监听、localStorage
  - `blog/[id].astro` 的复制按钮：创建节点、Clipboard API、错误处理
  - `blog/[id].astro` 的滚动高亮：IntersectionObserver、Map 数据结构
  - `components/PostCard.astro` 的字数统计：字符串方法、箭头函数、模板字符串
- **知识清单**（按序）：
  1. 变量与类型、`const/let`、模板字符串（你每天都在写）
  2. 函数：声明/箭头函数/回调（`posts.map((post) => ...)` 是什么）
  3. 数组与对象：`map/filter/sort/slice`——你的文章列表全是它们
  4. DOM：查询（querySelectorAll）、创建（createElement）、增删改（replaceWith）
  5. 事件：addEventListener、事件对象、事件委托
  6. **作用域与闭包**：脚本里 `byId` 为什么在回调里还能访问
  7. 错误处理：try/catch（复制按钮的失败降级）
  8. 模块：import/export（Astro frontmatter 里的 import 是什么机制）
- **实战任务**：给项目页 `/projects/` 加一个「按语言筛选」的按钮组——点击 JavaScript/C/Astro 只显示对应卡片。**全程不用框架，纯原生 JS**。
- **验收标准**：不看旧代码，能独立写出一个「事件监听 + DOM 更新」的小功能；能向别人解释「为什么主题脚本要放在页面底部」。
- **资源**：javascript.info（有中文，公认最好的系统教程）

### L4 异步与数据（难度 ★★★，2 周）

- **目标**：理解「JavaScript 是单线程的，靠事件循环处理异步」；能自信地使用 fetch 和处理错误。
- **锚点文件**：`src/utils/github.ts`（fetch + 超时 + 兜底）、`rss.xml.js` / `sitemap.xml.js`（构建期数据生成）
- **知识清单**：
  - Promise：三种状态、then/catch、为什么是异步的
  - async/await：语法糖的本质（你在 github.ts 里用过）
  - fetch 与 JSON：请求头（User-Agent/Accept）、状态码检查、`res.json()`
  - 超时与兜底：AbortSignal.timeout、try/catch 降级（你的快照机制）
  - 事件循环（Event Loop）：为什么 fetch 不阻塞页面
- **实战任务**：给作品集页加「加载中…」与「数据来源：实时/快照」的状态显示；再把快照逻辑改成「最多重试 2 次」。
- **验收标准**：能画出「用户访问 projects 页 → 数据如何到达浏览器」的时序图；能解释断网时页面为什么还能正常显示。
- **资源**：MDN Fetch、javascript.info 的 Promise 章节

### L5 组件化与框架思维（难度 ★★★，2-3 周）

- **目标**：把 Astro 里「隐性用过」的组件思想显性化；然后学一个主流框架（推荐 React，就业面最广），体会「思想相同、机制不同」。
- **锚点文件**：`components/PostCard.astro`（Props 进、模板出）、`layouts/BaseLayout.astro`（slot 插槽）、`[id].astro`（动态路由 + 数据传递）
- **知识清单**：
  - 组件三要素：输入（props）、输出（模板）、状态（Astro 构建期无状态 vs React 运行时状态）
  - Astro 的「零 JS 默认」与 React 的「运行时渲染」对比——为什么博客选 Astro、应用选 React
  - 插槽与组合：slot vs children
  - 路由对比：Astro 文件路由 vs React Router
- **实战任务**：用 React（Vite 脚手架）重写「文章卡片列表 + 语言筛选」，数据用同一份 `projects.json`；对比两版代码写一篇博客（这本身就是一篇好文章！）。
- **验收标准**：能说清「Astro 组件在构建期执行、React 组件在用户浏览器执行」这个本质区别。

### L6 工程化与质量（难度 ★★☆，贯穿式，1-2 周）

- **目标**：从「能跑就行」升级为「团队级质量标准」。
- **锚点文件**：`.github/workflows/deploy.yml`（你写的 CI）、Mizuki 的 `biome.json` 和 `tests/` 目录（现成的学习样本）
- **知识清单**：代码规范工具（Biome/ESLint + Prettier）、类型检查（`astro check`）、单元测试入门（Node 内置 test runner，Mizuki 里有真实例子）、语义化提交信息、版本号语义（SemVer）
- **实战任务**：给学习版的 CI 加 `astro check` 和 biome 两道检查闸门；给 `getPublishedPosts()` 写 3 个单元测试。
- **验收标准**：故意提交一个类型错误，CI 变红并指出位置。

### L7 上线强化：性能 / SEO / 无障碍（难度 ★★☆，1-2 周）

- **目标**：把 Lighthouse 的四个 100 从「碰巧拿到」变成「知道为什么」。
- **锚点文件**：`sitemap.xml.js`、BaseLayout 的 OG 标签与防闪烁脚本、robots.txt
- **知识清单**：渲染关键路径（Critical Rendering Path）、缓存与文件名 hash（`_astro/index.3f2a.css` 的 hash 是干嘛的）、Core Web Vitals 三项指标、SEO 三件套（title/description/sitemap）、无障碍（对比度、键盘导航、aria）
- **实战任务**：用 Lighthouse 审计水墨版（它还没被审计过），把发现的每个问题修掉并记录原因。
- **验收标准**：能解释 FOUC 为什么被防住了；能列出三个让 Lighthouse 掉分的常见错误。

### L8 毕业项目（难度 ★★★★，开放时长，选一个）

- **A. TypeScript 迁移**：把学习版的 `utils/` 和 frontmatter 类型全面 TS 化——C++ 学生会爱上类型系统。
- **B. React 版博客**：用 Next.js/Astro+React 重写学习版，对比产出「两种架构」长文。
- **C. RAG 问答（原规划）**：文章向量化 + 检索增强问答——打通你的 Python/AI 线与前端的交汇点，简历的亮点项目。

---

## 三、时间规划（12 周，每周 6-8 小时，可顺延）

| 周 | 内容 | 里程碑 |
|---|---|---|
| 1 | L1 HTML + L2 CSS 开课 | 手写页面骨架 |
| 2-3 | L2 CSS（手写 PostCard 复刻） | 纯 CSS 复刻完成 |
| 3-6 | L3 JavaScript 核心（与 L2 收尾并行） | 语言筛选按钮上线 |
| 7-8 | L4 异步与数据 | 状态显示 + 重试逻辑上线 |
| 9-10 | L5 学 React 并对比 | 对比文章发布到博客 |
| 11 | L6 工程化（CI 闸门 + 测试） | CI 红灯演示 |
| 12 | L7 上线强化 + 复盘 | Lighthouse 审计报告 |

规则：**每周的产出必须是一段提交到仓库的代码**，而不是「看完了」。卡住超过 2 小时就记录问题去问 AI——但要先带着自己的猜测去问（这正是本项目 Prompt 复盘里总结的原则）。

---

## 四、学习方法与检验机制

1. **以自己的项目为教材**：每个新概念先在自己仓库里 grep 一遍找真实用例，再看教程。
2. **费曼检验**：LEARNING.md 第 3 节那种「逐行讲解」自己给自己写——写不出就是没懂。
3. **滚动检验**：LEARNING.md 第 8 节的 5 道题（Q4/Q5 还是欠着的动手题！）作为 L3/L5 的入门检验。
4. **每周一篇学习笔记发到博客**：你的博客既是作品也是学习日志，笔记本身就是内容产出。
5. **提交纪律**：一个知识点一个 commit，提交信息写清「学到了什么」——一年后 git log 就是你的学习史。

---

## 五、资源清单（少而精）

- **MDN Web Docs**（developer.mozilla.org）：HTML/CSS/JS 的权威词典，遇到不懂的属性先查它
- **javascript.info**（有中文）：L3 的主线教程，系统且免费
- **Astro 官方文档**（docs.astro.build）：记住本项目教训——以它为准，教程只当线索
- **Tailwind 官方文档**：当成「类名词典」用，不通读
- **roadmap.sh/frontend**：等 L5 之后再看，用来查漏而不是照着学
- **Flexbox Froggy / Grid Garden**：两个小游戏，L2 的开胃菜

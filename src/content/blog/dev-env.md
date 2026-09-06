---
title: 我的开发环境：Windows + Git Bash
pubDate: 2026-08-28
description: 记录一台 Windows 电脑上够用的 Web 开发环境：Node、Git Bash，以及为什么命令要按 POSIX 风格写。
tags: [工具]
---

网上教程的命令十有八九是给 macOS / Linux 写的，Windows 用户跟着敲会各种报错。我的解法：装 Git for Windows，用它自带的 **Git Bash**。

## 现在的环境

- Windows（x64）
- Node.js LTS（官网安装包，一路下一步）
- Git for Windows（自带 Git Bash、`curl`、`ssh`）
- 编辑器里装了 Astro / Tailwind 的语法插件

## 为什么坚持 POSIX 风格

POSIX 风格指 Unix 系的命令习惯，比如设置临时环境变量再跑命令：

```bash
# POSIX 写法：教程里几乎都长这样
NODE_ENV=production npm run build
```

```powershell
# PowerShell 的写法完全不同，直接抄上面的会报错
$env:NODE_ENV = "production"; npm run build
```

统一用 POSIX 风格的好处：教程命令基本能直接用，将来部署到 Linux 服务器也不水土不服。

## 一个教训

项目路径里带中文或空格，迟早会被某个工具链卡住。下次建项目，我会先想好路径——纯英文、无空格。

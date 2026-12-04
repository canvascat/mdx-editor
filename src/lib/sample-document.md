---
title: 欢迎使用 mdx-editor
---

# 欢迎使用 mdx-editor

这是一个本地优先的 Markdown / MDX 编辑器。左侧用 [CodeMirror 6](https://codemirror.net/) 编辑，右侧由 [Sätteri](https://satteri.bruits.org/) 实时渲染。

## 已接入

- shadcn/ui（Nova 风格）
- CodeMirror 6
- Sätteri（浏览器 WASM）
- PWA（`vite-plugin-pwa`，更新前会提示）
- File System Access API（打开本地文件夹、目录树、自动保存）

## GFM 示例

- 任务列表
  - [x] 初始化仓库
  - [x] 接入基础技术栈
  - [x] 接入 File System Access API

表格：

| 模块   | 作用          |
| ------ | ------------- |
| 编辑器 | 编写 Markdown |
| 预览   | 即时查看 HTML |

行内代码 `markdownToHtml`，以及代码块：

```ts
import { markdownToHtml } from "satteri";

const { html } = markdownToHtml("# Hello");
```

> 当前预览走 HTML 渲染路径，不会执行 MDX 中的 JavaScript。自定义组件的安全求值会在后续版本再加。

脚注示例。[^1]

[^1]: Sätteri 默认开启 GFM 和 frontmatter。

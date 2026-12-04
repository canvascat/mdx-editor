---
title: 欢迎使用 mdx-editor
---

# 欢迎使用 mdx-editor

这是一个本地优先的 Markdown / MDX 编辑器。左侧用 [CodeMirror 6](https://codemirror.net/) 编辑，右侧由 [Sätteri](https://satteri.bruits.org/) 实时渲染。点「复制到公众号」可以把排好版的正文贴进微信公众号；像 [这个外链](https://example.com/) 会收成文末脚注。

## 已接入

- shadcn/ui（Nova 风格）
- CodeMirror 6
- Sätteri（浏览器 WASM）
- PWA（`vite-plugin-pwa`，更新前会提示）
- File System Access API（打开本地文件夹、目录树、自动保存）
- 公众号排版（一键复制、目录、微信脚注、外链转 span）
- 自定义文章主题和 CSS，以及二维码、代码 diff 组件

## GFM 示例

- 任务列表
  - [x] 初始化仓库
  - [x] 接入基础技术栈
  - [x] 接入 File System Access API
  - [x] 接入公众号排版与一键复制
  - [x] 接入自定义主题与内置组件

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

## 提示块和图片说明

> [!tip] 可复制到公众号
> 这段提示、下面的二维码卡片和代码窗口装饰，都会随「复制到公众号」一起带走。

> [!warning]
> 自定义 CSS 和文章主题保存在浏览器本地，换设备后需要重新选择。

图片可以用 `![说明|宽度x高度](url)` 的写法；本地图片仍从工作区解析。

## 内置组件

二维码卡片（也可用 `<QRCodeBlock url="https://satteri.bruits.org/" text="Sätteri" />`）：

```qr
title=Sätteri
https://satteri.bruits.org/
```

代码对比（也可用 `<CodeDiff>`）：

```diff
--- src/lib/compile-markdown.ts
+++ src/lib/compile-markdown.ts
@@
-const { html } = markdownToHtml(source);
+const { html } = markdownToHtml(rewriteBuiltinTags(source));
```

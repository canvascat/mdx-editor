---
title: 欢迎使用 mdx-editor
---

# 欢迎使用 mdx-editor

这是一个本地优先的 Markdown / MDX 编辑器。左侧用 [CodeMirror 6](https://codemirror.net/) 编辑，右侧由 [Sätteri](https://satteri.bruits.org/) 实时渲染。点「复制到公众号」可以把排好版的正文贴进微信公众号；像 [这个外链](https://example.com/) 会收成文末脚注。

## 已接入

- shadcn/ui（Nova 风格）
- CodeMirror 6
- Sätteri（浏览器 WASM，MDX 求值）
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
  - [x] 接入内置 MDX 组件求值

表格：

| 模块   | 作用          |
| ------ | ------------- |
| 编辑器 | 编写 Markdown |
| 预览   | 即时查看 HTML |

行内代码 `evaluate`，以及代码块：

```ts
import { evaluate } from "satteri";
import * as runtime from "react/jsx-runtime";

const { default: Content } = evaluate("# Hello", { ...runtime });
```

> 文章按 MDX 编译。`<QRCode />` 这类内置组件会真正渲染；`{表达式}` 会作为 JavaScript 运行。暂不支持 `import` 自定义文件。

脚注示例。[^1]

[^1]: Sätteri 默认开启 GFM 和 frontmatter。

## 提示块和图片说明

> [!tip] 可复制到公众号
> 这段提示、下面的二维码卡片和代码窗口装饰，都会随「复制到公众号」一起带走。

> [!warning]
> 自定义 CSS 和文章主题保存在浏览器本地，换设备后需要重新选择。内置主题不能修改，预览主题在右下角切换。

图片可以用 `![说明|宽度x高度](url)` 的写法；本地图片仍从工作区解析。

## 内置组件

二维码和二维码卡片：

<QRCode url="https://satteri.bruits.org/" />

<QRCodeBlock url="https://satteri.bruits.org/" text="Sätteri" />

也可以继续用 ` ```qr ` 代码块。代码对比：

<CodeDiff code={`--- src/lib/compile-markdown.ts
+++ src/lib/compile-markdown.ts
@@
-const { html } = markdownToHtml(source);
+const { default: Content } = evaluate(source, runtime);
`} />

# mdx-editor

[![许可](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](./LICENSE)
[![最新版本](https://img.shields.io/github/v/release/canvascat/mdx-editor)](https://github.com/canvascat/mdx-editor/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/canvascat/mdx-editor/ci.yml?branch=dev&label=CI)](https://github.com/canvascat/mdx-editor/actions/workflows/ci.yml)
[![在线预览](https://img.shields.io/badge/demo-GitHub%20Pages-4c7af0)](https://canvascat.github.io/mdx-editor/)

本地优先的 Markdown / MDX 笔记编辑器。编辑和预览都在浏览器里完成，不需要自己的应用服务器。

在线预览：<https://canvascat.github.io/mdx-editor/>

## 功能

- 用 [CodeMirror 6](https://codemirror.net/) 编辑，用 [Sätteri](https://satteri.bruits.org/) 在浏览器中实时预览
- 通过 [File System Access API](https://developer.mozilla.org/zh-CN/docs/Web/API/File_System_Access_API) 打开本地文件夹或文件，支持目录树、自动保存和多工作区（桌面版 Chrome / Edge；其他浏览器可打开单个文件并下载保存）
- 可安装为 PWA
- 公众号排版：一键复制（行内样式）、目录、微信脚注；非公众号外链会改成文字并在文末列出
- 多套文章主题和自定义 CSS，以及二维码、代码对比、提示块等内置组件
- 代码高亮、文档格式化、公式（KaTeX；复制到公众号时转为图片）
- 导出 Markdown、独立 HTML 和 PDF（在打印对话框中选择「另存为 PDF」）
- 编辑区与预览同步滚动；快捷键可在设置中修改
- 可选图床，插入本地图片时上传

## 开发

基于 [Vite+](https://viteplus.dev/) + React + TypeScript，UI 使用 [shadcn/ui](https://ui.shadcn.com/)（Nova），包管理器为 pnpm。日常开发在 `dev` 分支。

```bash
pnpm dev
```

```bash
pnpm build
pnpm preview
```

PWA 和服务 Worker 请用 `pnpm build && pnpm preview` 验证；开发服务器默认不注册 Service Worker。

## 发布

版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。提交信息使用 `:gitmoji: type(scope): 描述`，例如 `:sparkles: feat(image-host): 添加图床设置`、`:bug: fix(image-host): 修复 ImgBB 错误提示`。gitmoji 见 [gitmoji.dev](https://gitmoji.dev/)，type 与 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/) 一致。更新说明见 [CHANGELOG.md](./CHANGELOG.md)。

在 `dev` 且工作区干净时执行 `pnpm release`（也可以是 `pnpm release -- patch`、`minor` 或 `major`）。该命令会更新版本号、生成 changelog、提交并打上 `v*` 标签，同时创建 GitHub Release。推送标签后，GitHub Pages 才会更新线上环境。发布完成后，把 `dev` 快进合并到 `main`：

```bash
git checkout main
git merge --ff-only dev
git push origin main
```

## 使用

在桌面版 Chrome 或 Edge 中，点侧边栏左上角打开本地工作区。文件夹工作区支持新建、重命名和删除；编辑后约 0.8 秒自动保存，也可以用保存快捷键立即写入。刷新后如需重新授权，在工作区列表里再点一次即可。相对路径图片会从当前文件夹工作区解析。

使用指南、主题、组件、图床和快捷键都在侧边栏或设置里。预览主题在状态栏右下角切换。内置主题和组件示例只读；自定义样式请在设置的「自定义 CSS」中编写。内置组件可以直接写成 `<QRCode />`、`<QRCodeBlock />`、`<CodeDiff />`，也可以用 `qr` / `diff` 代码块和 `> [!tip]` 提示块。图片可用 `![说明|320x200](./pic.png)` 同时设置说明和宽高。

建议在桌面版 Chrome 或 Edge 中使用「复制到公众号」，再粘贴到公众号后台。

## 限制

Sätteri 依赖 `SharedArrayBuffer`，需要这两个响应头：

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

`pnpm dev` 和 `pnpm preview` 已经配好。GitHub Pages 不能自定义响应头，部署后会通过 `coi-serviceworker` 补上；首次打开可能会自动刷新一次。

预览会求值 MDX 中的表达式。暂不支持 `import` 自定义文件或 npm 包；遇到未注册的组件时，预览会报错。

## 许可证

Copyright (C) 2026 yanzhuang

本项目以 [GNU General Public License v3.0](./LICENSE) 授权发布。

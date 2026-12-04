# mdx-editor

本地优先的 Markdown / MDX 笔记编辑器。当前已接入：

- [Vite+](https://viteplus.dev/) + React + TypeScript，包管理器为 pnpm
- [shadcn/ui](https://ui.shadcn.com/)（Nova 风格，Tailwind CSS v4）
- [CodeMirror 6](https://codemirror.net/) 编辑器
- [Sätteri](https://satteri.bruits.org/) 在浏览器中通过 WASM 做实时预览
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)（有更新时先提示再刷新）
- [File System Access API](https://developer.mozilla.org/zh-CN/docs/Web/API/File_System_Access_API)（打开本地文件夹、目录树、自动保存；下次进入会尽量恢复上次的文件夹）

## 开发

```bash
pnpm dev
```

```bash
pnpm build
pnpm preview
```

PWA 和服务 Worker 请用 `pnpm build && pnpm preview` 验证；开发服务器默认不注册 Service Worker。

## 本地文件

在桌面版 Chrome 或 Edge 中，可以用「打开文件夹」授权一个本地目录。目录树支持新建、重命名和删除，编辑后约 0.8 秒会自动写回文件，也可以用 `Ctrl/Cmd + S` 立即保存。目录句柄会记在 IndexedDB 里，刷新后如果还需要授权，点「恢复上次文件夹」即可。预览里的相对路径图片会从同一个工作区解析。

Firefox、Safari 和大多数手机浏览器还不支持打开整个文件夹。这时会提示已降级为「打开单个文件 + 下载保存」。

## 需要知道的限制

Sätteri 的浏览器构建依赖 `SharedArrayBuffer`，因此开发、预览和生产环境都需要这两个响应头：

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

`pnpm dev` 和 `pnpm preview` 已经配好。部署到静态托管时，也要在对应平台加上同样的响应头。

当前预览走 `markdownToHtml`，不会执行 MDX 里的 JavaScript。自定义组件的安全求值会在后续再做。

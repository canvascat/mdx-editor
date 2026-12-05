# mdx-editor

本地优先的 Markdown / MDX 笔记编辑器。当前已接入：

- [Vite+](https://viteplus.dev/) + React + TypeScript，包管理器为 pnpm
- [shadcn/ui](https://ui.shadcn.com/)（Nova 风格，Tailwind CSS v4）
- [CodeMirror 6](https://codemirror.net/) 编辑器
- [Sätteri](https://satteri.bruits.org/) 在浏览器中通过 WASM 做实时预览
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)（有更新时先提示再刷新）
- [File System Access API](https://developer.mozilla.org/zh-CN/docs/Web/API/File_System_Access_API)（打开本地文件夹、目录树、自动保存；下次进入会尽量恢复上次的文件夹）
- 公众号排版：一键复制（行内样式）、目录、微信脚注，以及把非公众号外链转成 `span`
- 自定义文章主题和 CSS，以及内置二维码、代码 diff 等 MDX 组件

## 开发

日常开发在 `dev` 分支进行。发布版本时才会把改动合并到 `main`，并部署到线上环境。

```bash
pnpm dev
```

```bash
pnpm build
pnpm preview
```

PWA 和服务 Worker 请用 `pnpm build && pnpm preview` 验证；开发服务器默认不注册 Service Worker。

## 分支与发布

- 开发在 `dev` 分支
- 版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)：`主版本.次版本.补丁`（例如 `0.1.0`）
- 提交信息建议使用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)，例如 `feat: 添加图床设置`、`fix: 修复 ImgBB 错误提示`，这样发布时能自动生成更新说明
- 发布记录写在 [CHANGELOG.md](./CHANGELOG.md)

发布新版本时，先确认当前在 `dev` 且工作区干净，然后执行：

```bash
pnpm release
```

也可以指定版本级别：`pnpm release -- patch`、`pnpm release -- minor` 或 `pnpm release -- major`。

该命令会更新版本号、生成 changelog、提交并打上 `v*` 标签，同时创建 GitHub Release。推送标签后，GitHub Pages 才会更新线上环境。发布完成后，把 `dev` 合并到 `main`，让主分支与已发布版本保持一致：

```bash
git checkout main
git merge --ff-only dev
git push origin main
```

## 在线预览

正式发布版本（推送 `v*` 标签）后会部署到 GitHub Pages：<https://canvascat.github.io/mdx-editor/>

GitHub Pages 不能设置自定义响应头。部署后的页面会通过 `coi-serviceworker` 补上 `Cross-Origin-Opener-Policy` 和 `Cross-Origin-Embedder-Policy`，以便 Sätteri 使用 `SharedArrayBuffer`。首次打开可能会自动刷新一次。

## 本地文件

在桌面版 Chrome 或 Edge 中，可以点侧边栏左上角切换、打开或关闭本地工作区。每个工作区是一个文件夹或一个文件，可以同时保留多个，下方只显示当前工作区的文件树。文件夹下的目录树支持新建、重命名和删除，编辑后约 0.8 秒会自动写回文件，也可以用 `Ctrl/Cmd + S` 立即保存。工作区句柄会记在 IndexedDB 里，刷新后如果还需要授权，在切换列表里点对应项即可恢复。预览里的相对路径图片会从当前文件夹工作区解析。

Firefox、Safari 和大多数手机浏览器还不支持打开整个文件夹。这时会提示已降级为「打开单个文件 + 下载保存」。

## 文章样式和内置组件

界面采用单层左侧栏加底部状态栏的布局。侧边栏左上角用来切换工作区，主列表只显示当前工作区的文件树；最下方可以打开使用指南和设置。使用指南是一份内置的 MDX（`src/guide.mdx`），点击后会在编辑器里打开并在右侧预览，内容只读。主题和组件在「设置」里，列表只显示名称，说明放在悬停提示中；点名称会在编辑器里预览。侧边栏可以折叠。底部状态栏显示保存状态，右下角可以切换预览主题，「复制到公众号」和「导出」也在这里。编辑区和预览区会同步滚动。

预览在 `srcdoc` iframe 里渲染，允许脚本运行，但不与编辑器同源，这样预览里的脚本不能访问编辑器本身。预览和外壳的 Tailwind、暗色主题是隔开的。在设置的「主题」里可以打开各套原创排版的 CSS（默认、衬线、极简、笔记蓝、朱红、清青、暮紫、墨黑、松绿）。内置主题只读，不能修改。需要调整样式时，打开「自定义 CSS」在编辑器里写。选择器会自动限制在正文里，并同时用于预览和「复制到公众号」。预览使用哪套排版，在状态栏右下角切换。内置排版写在 `src/themes/` 下的 CSS 文件里，这些样式是重新实现的，不是从其他项目搬来的。

在设置的「组件」里点击一项，会在编辑器中打开对应示例（`src/builtins/` 下的 MDX 文件）并在右侧预览。内置示例只读；把鼠标移到名称上可以看到说明，点右侧的插入按钮才会把写法写进当前文章。

预览用 Sätteri 把文章编译成 MDX 组件并求值。内置组件会注册到运行时，可以直接这样写：

```mdx
<QRCode url="https://satteri.bruits.org/" />

<QRCodeBlock url="https://satteri.bruits.org/" text="Sätteri" />

<CodeDiff
	code={`- old
+ new`}
/>
```

也可以继续用 `qr` / `diff` 代码块。普通 `qr` 只生成一张二维码；带标题或使用 `QRCodeBlock` 时会排成卡片。

提示块：

```md
> [!tip] 标题可选
> 这是提示内容。
```

也支持 `note`、`warning`、`error`、`success`、`question` 等。图片可用 `![说明|320x200](./pic.png)` 同时设置说明和宽高。代码块会加上窗口装饰，并按围栏语言做语法高亮；复制到公众号时，这些颜色会尽量写成行内样式一起带上。

## 导出

状态栏的「导出」可以下载当前 Markdown / MDX（或正在编辑的 CSS），也可以导出带当前排版的独立 HTML。导出 PDF 会打开浏览器的打印对话框，选择「另存为 PDF」即可。相对路径图片会尽量内嵌到 HTML / PDF 中。

## 格式化

状态栏的「格式化」会用 Prettier 整理当前文档。Markdown / MDX 会保留已有的正文换行，自定义 CSS 也可以格式化。快捷键是 `Shift` + `Alt` + `F`（Mac 上是 `Shift` + `Option` + `F`）。只读文档不可用。

## 公式

支持行内公式 `$E=mc^2$` 和独立成段的 `$$...$$`。预览和导出的 HTML / PDF 会用 KaTeX 渲染；复制到公众号时，公式会转成图片，避免公众号编辑器丢样式。

## 复制到公众号

预览编译完成后，点「复制到公众号」。复制时会：

- 套用一套浅色正文样式，并把样式写成行内 `style`（公众号编辑器通常不保留外部 CSS）
- 在标题后插入目录（至少两个二级或三级标题时）
- 把非微信公众号（`mp.weixin.qq.com`）的外链改成普通文字，并在文末列出「参考链接」脚注
- 尽量把图片转成 data URL 一并写入剪贴板；过大或无法读取的图片需要在公众号里重新上传

建议在桌面版 Chrome 或 Edge 中复制，然后粘贴到公众号后台的图文编辑器。

## 需要知道的限制

Sätteri 的浏览器构建依赖 `SharedArrayBuffer`，因此开发、预览和生产环境都需要这两个响应头：

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

`pnpm dev` 和 `pnpm preview` 已经配好。GitHub Pages 会用 `coi-serviceworker` 补上这两个头；部署到其他能设置响应头的平台时，也可以直接配置它们。

当前预览会求值 MDX：`<QRCode />`、`<QRCodeBlock />`、`<CodeDiff />` 是注册好的内置组件，花括号里的表达式会作为 JavaScript 运行。暂不支持 `import` 自定义文件或 npm 包；遇到未注册的组件时，预览会报错。

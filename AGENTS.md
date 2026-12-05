# AGENTS.md

本文件给在本仓库中工作的 AI 编码助手和贡献者阅读。面向使用者的说明见 [README.md](./README.md)。

## 技术栈

[Vite+](https://viteplus.dev/) + React + TypeScript，包管理器为 pnpm。UI 使用 [shadcn/ui](https://ui.shadcn.com/)（Nova 风格，组件是 `@base-ui/react`，不要引入官方的 Radix 版 shadcn 组件）。编辑器为 [CodeMirror 6](https://codemirror.net/)，MDX 预览为 [Sätteri](https://satteri.bruits.org/)（浏览器 WASM）。PWA 使用 [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)。

## 常用命令

```bash
pnpm dev
pnpm build
pnpm preview
```

PWA 和服务 Worker 请用 `pnpm build && pnpm preview` 验证；开发服务器默认不注册 Service Worker。提交前会跑 `vp staged`（`vp check --fix`）。

## 分支

日常开发在 `dev` 分支。`main` 只跟踪已发布版本。不要在未要求时打 `v*` 标签、执行发布或更新生产环境。

## 提交

提交信息使用 `:gitmoji: type(scope): 描述`，例如：

- `:sparkles: feat(image-host): 添加图床设置`
- `:bug: fix(image-host): 修复 ImgBB 错误提示`

gitmoji 见 [gitmoji.dev](https://gitmoji.dev/)。`type` 与 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/) 一致，取 `feat`、`fix`、`docs`、`style`、`refactor`、`perf`、`test`、`chore`、`ci`、`build` 或 `revert`；`scope` 必填。`.vite-hooks/commit-msg` 会校验这一格式。

发布时会据此生成 [CHANGELOG.md](./CHANGELOG.md)。changelog 解析同时兼容以前没有 gitmoji 或 scope 的提交。

## 发布

版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。只在被要求发布时进行。

先确认当前在 `dev` 且工作区干净，然后执行 `pnpm release`（也可以是 `pnpm release -- patch`、`minor` 或 `major`）。该命令会更新版本号、生成 changelog、提交并打上 `v*` 标签，同时创建 GitHub Release。推送标签后，GitHub Pages 才会更新线上环境。发布完成后，把 `dev` 快进合并到 `main`：

```bash
git checkout main
git merge --ff-only dev
git push origin main
```

发布提交信息由 release-it 生成，格式为 `:bookmark: chore(release): 发布 v${version}`。不要使用 `pnpm release -- minor --ci`（多出来的 `--` 会让 `--ci` 变成位置参数）；需要 CI 模式时用 `pnpm exec release-it minor --ci`。

## 实现约定

- 面向用户的文案使用简体中文。
- 预览在 `srcdoc` iframe 中隔离（`sandbox="allow-scripts"`）。排版主题固定浅色，不跟随外壳的亮色 / 暗色。
- 生产环境的 base 是 `/mdx-editor/`（由 `DEPLOY_BASE` 注入）。引用 `public` 中的资源时，路径必须能在这个 base 下工作。
- Sätteri 依赖 `SharedArrayBuffer`，需要 `Cross-Origin-Opener-Policy: same-origin` 和 `Cross-Origin-Embedder-Policy: require-corp`。`pnpm dev` 和 `pnpm preview` 已经配好；GitHub Pages 不能自定义响应头，部署后由 `coi-serviceworker` 补上。
- 图床令牌只存在 `localStorage`，界面上只显示图床类别，不要把令牌写进界面或提交到仓库。
- 不要改写 [LICENSE](./LICENSE) 的官方文本，也不要提交 `dist/`。

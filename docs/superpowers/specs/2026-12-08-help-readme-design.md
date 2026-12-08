# 帮助页：去掉欢迎，改为 README

日期：2026-12-08  
状态：已确认设计，待实现计划

## 目标

- 去掉「欢迎」帮助文档（`sample-document`）。
- 将欢迎样例中与使用相关的功能说明与必要示例，精简并入 `src/guide.mdx`。
- 原展示欢迎文档之处改为展示仓库根 `README.md`：帮助页对应 tab，以及未打开工作区时的默认编辑内容。

## 非目标

- 不提交/推送实现，除非另行要求；关于页 GitHub 未提交改动保持不动。
- 不改发布流程、Pages、CloudAgent。
- 不把「已接入」技术清单或 Sätteri `evaluate` 等开发向示例搬进指南。

## 数据与入口

- `EditorDocument` / `HelpDocKind`：`welcome` 改为 `readme`。
- `HELP_DOCS` 中间项：
  - `id` / `kind`: `readme`
  - `label`: `README`
  - `fileName`: `README.md`
  - `source`: 根目录 `README.md` 的 Vite `?raw` 引入（与 `CHANGELOG.md` 相同方式，优先 `../../README.md?raw`）。
- `library-tabs.ts`、`editor-tabs.tsx` 及所有 `welcome` 分支改为 `readme`。
- 空工作区默认文章：与帮助 README 使用同一 README 源初始化（`use-workspace.ts` 等处不再依赖 `SAMPLE_DOCUMENT`）。
- 删除 `src/lib/sample-document.md`、`src/lib/sample-document.ts`，并清理全部引用。
- 帮助 tab 顺序不变：使用指南 → README.md → 更新日志；设置「帮助」入口不变。

## 指南与文案

在 `guide.mdx` 中精简补充：

- 提示块用法（如 `> [!tip]` / `> [!warning]`）及短示例；
- 图片尺寸写法 `![说明|宽x高](url)`；
- 内置组件：`<QRCode />`、`<QRCodeBlock />`、`<CodeDiff />`，以及 `qr` / `diff` 代码块各一小段可预览示例。

更新交叉引用：

- `guide.mdx`：帮助 tabs 描述改为「使用指南、README、更新日志」；
- `README.md`「使用」段：去掉对「欢迎」的提及，改为 README 自身。

## 验证

- `pnpm exec tsc --noEmit`
- `pnpm build`

## 验收标准

1. 帮助页三个 tab 为使用指南、README.md、更新日志；无「欢迎」。
2. README tab 与空工作区默认内容均来自根 `README.md`。
3. 指南含精简后的提示块 / 图片尺寸 / 内置组件示例；无「已接入」清单与开发向 evaluate 示例。
4. 仓库中无 `sample-document` 文件与 `welcome` help kind。
5. tsc 与 build 通过。

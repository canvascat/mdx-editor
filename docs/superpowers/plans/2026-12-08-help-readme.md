# 帮助页去掉欢迎改为 README Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 去掉欢迎文档，帮助页与空工作区默认改为展示根目录 `README.md`，并将欢迎样例中的用法精简并入使用指南。

**Architecture:** 用 `readme` HelpDocKind 取代 `welcome`；根目录 `README.md?raw` 同时作为帮助 tab 源与空工作区默认文章；删除 `sample-document`；在 `guide.mdx` 精简补提示块 / 图片尺寸 / 内置组件示例并更新交叉引用。

**Tech Stack:** Vite+ / pnpm / React TypeScript；Vite `?raw`；现有 `HELP_DOCS` + `EditorTabs` 模式。

## Global Constraints

- 工作目录：`/Volumes/M1T/workspace/mdx-editor`，分支 `dev`；在用户 Mac 本地改，不启 CloudAgent（除非用户另说）。
- 提交格式：`:gitmoji: type(scope): 描述`；未要求则不要 push；不要动关于页 GitHub 未提交改动（`settings-page.tsx`）。
- 无单测套件：用 `pnpm exec tsc --noEmit` 与 `pnpm build` 验证。
- 不搬「已接入」清单与 Sätteri `evaluate` 开发向示例。

---

## File map

| File                                 | Role                                                       |
| ------------------------------------ | ---------------------------------------------------------- |
| `src/lib/editor-document.ts`         | `welcome`→`readme`；引入 `README.md?raw`；导出默认文章常量 |
| `src/lib/library-tabs.ts`            | LibraryTab kind 与分支                                     |
| `src/components/editor-tabs.tsx`     | 图标 kind 分支                                             |
| `src/hooks/use-workspace.ts`         | 空工作区 / 清空文档默认源                                  |
| `src/lib/sample-document.ts` / `.md` | 删除                                                       |
| `src/guide.mdx`                      | 精简并入示例；改帮助 tab 文案                              |
| `README.md`                          | 「使用」段去掉「欢迎」                                     |

---

### Task 1: 文档模型 welcome → readme

**Files:**

- Modify: `src/lib/editor-document.ts`
- Modify: `src/lib/library-tabs.ts`
- Modify: `src/components/editor-tabs.tsx`

**Interfaces:**

- Consumes: 根目录 `README.md`（`?raw`）
- Produces: `HelpDocKind` 含 `"readme"`；`HELP_DOCS` 中间项为 readme；`export const DEFAULT_ARTICLE: string`（与 README 源同一字符串）；`isHelpDocument` 识别 `readme`

- [ ] **Step 1: 改 `editor-document.ts` 导入与类型**

删除 `SAMPLE_DOCUMENT` 导入。增加：

```ts
import readmeSource from "../../README.md?raw";
```

（若 Vite 解析失败，与 CHANGELOG 同样处理：优先根路径；仅必要时再另议，不要复制一份 README 到 src。）

将：

```ts
| { kind: "welcome" }
```

改为：

```ts
| { kind: "readme" }
```

将：

```ts
export type HelpDocKind = "guide" | "welcome" | "changelog";
```

改为：

```ts
export type HelpDocKind = "guide" | "readme" | "changelog";
```

在 `HELP_DOCS` 数组定义之后增加：

```ts
export const DEFAULT_ARTICLE = readmeSource;
```

- [ ] **Step 2: 改 `HELP_DOCS` 中间项与 `isHelpDocument`**

中间项改为：

```ts
	{
		id: "readme",
		kind: "readme",
		label: "README",
		fileName: "README.md",
		source: readmeSource,
	},
```

`isHelpDocument` 中 `document.kind === "welcome"` 改为 `document.kind === "readme"`。

- [ ] **Step 3: 改 `library-tabs.ts`**

`LibraryTab.kind` 联合类型中 `"welcome"` → `"readme"`。

`getLibraryTabId` 与 `documentFromLibraryTab` 里两处：

```ts
document.kind === "guide" || document.kind === "welcome" || document.kind === "changelog";
```

与

```ts
tab.kind === "guide" || tab.kind === "welcome" || tab.kind === "changelog";
```

均改为使用 `"readme"`。

- [ ] **Step 4: 改 `editor-tabs.tsx`**

图标选择条件中 `item.kind === "welcome"` 改为 `item.kind === "readme"`。

- [ ] **Step 5: 类型检查**

Run: `pnpm exec tsc --noEmit`  
Expected: 仍会因 `use-workspace.ts` 引用 `sample-document` / 或别处残留 `welcome` 而失败亦可；若仅本任务文件已改完且 workspace 未改，预期有与 `SAMPLE_DOCUMENT` / `welcome` 相关的错误。本步以确认 `editor-document` / tabs 无笔误为主；完整绿灯在 Task 2 之后。

- [ ] **Step 6: Commit**

```bash
git add src/lib/editor-document.ts src/lib/library-tabs.ts src/components/editor-tabs.tsx
git commit -m ":sparkles: feat(help): 用 readme 文档模型取代 welcome"
```

---

### Task 2: 空工作区默认改为 README，删除 sample-document

**Files:**

- Modify: `src/hooks/use-workspace.ts`
- Delete: `src/lib/sample-document.ts`
- Delete: `src/lib/sample-document.md`

**Interfaces:**

- Consumes: `DEFAULT_ARTICLE` from `@/lib/editor-document`
- Produces: 无 `SAMPLE_DOCUMENT` / `sample-document` 引用

- [ ] **Step 1: 替换 `use-workspace.ts` 导入与四处用法**

将：

```ts
import { SAMPLE_DOCUMENT } from "@/lib/sample-document";
```

改为：

```ts
import { DEFAULT_ARTICLE } from "@/lib/editor-document";
```

把文件内全部 `SAMPLE_DOCUMENT` 替换为 `DEFAULT_ARTICLE`（当前共四处：`useState` 初始两处、约 583 行 `applyOpenedFile(..., SAMPLE_DOCUMENT)`、`clearCurrentDocument` 内两处赋值）。

- [ ] **Step 2: 删除 sample 文件**

```bash
git rm src/lib/sample-document.ts src/lib/sample-document.md
```

- [ ] **Step 3: 确认无残留引用**

Run: `rg -n "sample-document|SAMPLE_DOCUMENT|welcome" src --glob '!node_modules'`  
Expected: 无 `sample-document` / `SAMPLE_DOCUMENT`；无 help kind `"welcome"`（文案里「欢迎使用」标题可保留）。

- [ ] **Step 4: 类型检查**

Run: `pnpm exec tsc --noEmit`  
Expected: exit 0

- [ ] **Step 5: Commit**

```bash
git add src/hooks/use-workspace.ts
git add -u src/lib/sample-document.ts src/lib/sample-document.md
git commit -m ":recycle: refactor(workspace): 默认文章改为 README 并移除欢迎样例"
```

---

### Task 3: 指南精简并入示例，更新交叉引用

**Files:**

- Modify: `src/guide.mdx`
- Modify: `README.md`

**Interfaces:**

- Consumes: 规格中的精简并入规则；现有指南章节结构
- Produces: 指南含提示块 / 图片尺寸 / 内置组件短示例；README 与指南不再提「欢迎」帮助 tab

- [ ] **Step 1: 更新 `guide.mdx` 帮助 tab 文案**

将「主题和组件」段中：

> 点「帮助」后，编辑区上方会列出使用指南、欢迎和更新日志

改为：

> 点「帮助」后，编辑区上方会列出使用指南、README 和更新日志

- [ ] **Step 2: 在 `guide.mdx`「请注意」之前插入「提示块、图片与内置组件」**

在「## 图表」整节之后、「## 请注意」之前插入大致如下内容（可微调措辞，须含可预览短示例；不要「已接入」清单，不要 `evaluate` 代码块）：

```mdx
## 提示块、图片与内置组件

提示块：

> [!tip] 可复制到公众号
> 提示块会随「复制到公众号」一起带走。

> [!warning]
> 自定义 CSS 和文章主题保存在浏览器本地；内置主题不能修改，预览主题在右下角切换。

图片可用 `![说明|宽度x高度](url)`；本地图片仍从工作区解析。

内置组件可直接写：

<QRCode url="https://canvascat.github.io/mdx-editor/" />

<QRCodeBlock url="https://canvascat.github.io/mdx-editor/" text="mdx-editor" />

也可用 `qr` / `diff` 代码块。代码对比：

<CodeDiff
	code={`--- before.md
+++ after.md
@@
-旧正文
+新正文
`}
/>
```

保留原有「## 请注意」小节（MDX / 花括号说明）。

- [ ] **Step 3: 更新 `README.md`「使用」段**

将：

> 使用指南、欢迎和更新日志在设置的「帮助」里

改为：

> 使用指南、README 和更新日志在设置的「帮助」里

- [ ] **Step 4: Commit**

```bash
git add src/guide.mdx README.md
git commit -m ":memo: docs(help): 指南并入组件示例并改欢迎为 README 引用"
```

---

### Task 4: 构建验证

**Files:**

- 无新增文件；确认工作区干净（允许已有的 `settings-page.tsx` 关于页改动继续未暂存）

- [ ] **Step 1: tsc**

Run: `pnpm exec tsc --noEmit`  
Expected: exit 0

- [ ] **Step 2: build**

Run: `pnpm build`  
Expected: 成功产出 `dist/`

- [ ] **Step 3: 快速自检文案**

Run: `rg -n "欢迎和更新日志|kind: \"welcome\"|SAMPLE_DOCUMENT|sample-document" src README.md`  
Expected: 无匹配（`guide.mdx` 标题「欢迎使用 mdx-editor」可保留，不应被这条模式误伤）

---

## Spec coverage

| Spec 项                                  | Task               |
| ---------------------------------------- | ------------------ |
| welcome→readme / HELP_DOCS / ?raw README | Task 1             |
| library-tabs / editor-tabs               | Task 1             |
| 空工作区默认 README / 删 sample-document | Task 2             |
| DEFAULT_ARTICLE 同源                     | Task 1+2           |
| guide 精简示例 + 交叉引用                | Task 3             |
| README 文案                              | Task 3             |
| tsc + build                              | Task 4             |
| 不碰 settings-page / 不 push             | Global Constraints |

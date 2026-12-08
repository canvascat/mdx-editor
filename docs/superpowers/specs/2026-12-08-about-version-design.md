# 关于页显示当前版本号设计

日期：2026-12-08  
状态：已定稿（聊天确认）

## 目标

- 在 设置 → 关于 中显示当前应用版本号。
- 不做基于 tag / GitHub Release 的更新检测。
- PWA 更新仍使用现有 Service Worker / `onNeedRefresh` 机制，不改动。

## 方案

- 构建时从 `package.json` 的 `version` 读取版本号，通过 Vite `define` 注入全局常量 `__APP_VERSION__`。
- `package.json` 的 `version` 由 release-it 维护，与 `v*` tag 一致，因此界面版本号与发版号同步。
- 构建时注入，离线可用，无需运行时请求。
- 界面显示格式：`v${__APP_VERSION__}`，如 `v0.2.0`。

## 改动文件

- `vite.config.ts`：读取根目录 `package.json`，在现有 `defineConfig` 中新增 `define: { __APP_VERSION__: JSON.stringify(pkg.version) }`，不改动 VitePWA 等现有配置。
- `src/vite-env.d.ts`：新增 `declare const __APP_VERSION__: string;`。
- `src/components/settings-page.tsx`：关于区块新增一个 `SettingsRow`，title 为「版本」，右侧 control 以只读文本显示 `v${__APP_VERSION__}`，风格与现有 `SettingsRow`（如 GitHub 行）一致。

## 非目标

- 不做「检查更新」按钮。
- 不拉取 GitHub `releases/latest`。
- 不在状态栏显示版本号。
- 不改 PWA 更新逻辑。

## 验收

- `pnpm build` 通过，产物中包含版本字符串 `0.2.0`。
- 本地打开 设置 → 关于，可见「版本」行显示 `v0.2.0`（当前 `package.json` 版本）。
- 关于页原有 GitHub 链接与 PWA 更新提示行为不变。

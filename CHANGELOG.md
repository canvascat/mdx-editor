# Changelog

本项目遵循[语义化版本](https://semver.org/lang/zh-CN/)。发布时会根据 `:gitmoji: type(scope): 描述` 格式的提交生成更新说明。

## [0.3.0](https://github.com/canvascat/mdx-editor/compare/v0.2.0...v0.3.0) (2026-12-13)

### 新功能

- **about:** 关于页显示当前版本号 ([e9e6e2e](https://github.com/canvascat/mdx-editor/commit/e9e6e2e87f673ff653a0d76b4e00e644e1575c22))

### 文档

- **about:** 添加关于页版本号设计说明 ([0b09c82](https://github.com/canvascat/mdx-editor/commit/0b09c82038cf1224b775f696b774b27419160658))

## [0.2.0](https://github.com/canvascat/mdx-editor/compare/v0.1.0...v0.2.0) (2026-12-08)

### 新功能

- **about:** 关于页增加 GitHub 仓库链接 ([28fa8b2](https://github.com/canvascat/mdx-editor/commit/28fa8b249bdf668a0c8a899f2b21e0efa797f02a))
- **help:** 在设置导航中加入帮助入口 ([809b7f8](https://github.com/canvascat/mdx-editor/commit/809b7f8a46d1ba4634ea39191f69de47ef88be5d))
- **help:** 扩展编辑文档模型以支持帮助页 ([864b53c](https://github.com/canvascat/mdx-editor/commit/864b53cd23333046b8d0e6bf74e741e3a587c04e))
- **help:** 添加帮助文档库 tab 辅助函数 ([4ff7866](https://github.com/canvascat/mdx-editor/commit/4ff7866e566fb2621645ac7c779e24cbc96a6e17))
- **help:** 用 readme 文档模型取代 welcome ([4f1ad4f](https://github.com/canvascat/mdx-editor/commit/4f1ad4fba85bd29443fcb17e1b5c4294229faf34))
- **help:** 设置帮助页接入文档 tab 并移除侧边栏指南 ([3438f67](https://github.com/canvascat/mdx-editor/commit/3438f67719f0cdde989447bb924a3251712345bf))
- **mermaid:** 支持 Mermaid 图表预览与导出 ([fcf736d](https://github.com/canvascat/mdx-editor/commit/fcf736dd50ff5f2a599f6f23a51e53c6b79e5c2b))
- **shortcuts:** 在设置中添加可配置快捷键 ([9deb5c0](https://github.com/canvascat/mdx-editor/commit/9deb5c06ffc2d3e149364a7148c983adc8aa355f))

### 修复

- **help:** 将 README 自动链接改为 Markdown 链接以兼容 MDX 预览 ([c5b6a5d](https://github.com/canvascat/mdx-editor/commit/c5b6a5d08264a9b389ebd25aa57426c6b04c4ddb))

### 重构

- **examples:** 将示例图片改为 public 路径 ([1795cb0](https://github.com/canvascat/mdx-editor/commit/1795cb032b097f78aac73301f6e46beceb183861))

### 文档

- **agents:** 将仓库约定移到 AGENTS.md ([1a2ad64](https://github.com/canvascat/mdx-editor/commit/1a2ad64ef500c76a6b11060d3296c180f8c0cf09))
- **help:** 指南并入组件示例并改欢迎为 README 引用 ([2a7ecbc](https://github.com/canvascat/mdx-editor/commit/2a7ecbce46ecc00c209576368c76362e93b2ef26))
- **help:** 指南并入组件示例并改欢迎为 README 引用 ([fd0d162](https://github.com/canvascat/mdx-editor/commit/fd0d162ab849635a1dffed440bc7654833ce577a))
- **help:** 添加去掉欢迎改为 README 的实现计划 ([22bf404](https://github.com/canvascat/mdx-editor/commit/22bf404f73678cfe04c6da66a3ebaccbd409309c))
- **help:** 添加去掉欢迎改为 README 的设计规格 ([c92fca9](https://github.com/canvascat/mdx-editor/commit/c92fca9f5631b18f0de513e08269605d20b04eb2))
- **help:** 添加设置帮助文档页实现计划 ([f0e47b7](https://github.com/canvascat/mdx-editor/commit/f0e47b772ce9b080c510dad64620928cedb6eb85))
- **help:** 添加设置帮助文档页设计规格 ([e01d161](https://github.com/canvascat/mdx-editor/commit/e01d16186a73cdb6d8e3e3ffd439599e4b7bcb80))
- **license:** 添加 GPL-3.0 许可证 ([e5e7e26](https://github.com/canvascat/mdx-editor/commit/e5e7e267f9b704ae1c822ef118f0335eb53994dd))
- **readme:** 精简 README 并添加徽章 ([c3c90a3](https://github.com/canvascat/mdx-editor/commit/c3c90a379f9a3db66870ccef6d2dfe9cacab8152))

# Changelog

本项目遵循[语义化版本](https://semver.org/lang/zh-CN/)。发布时会根据 Conventional Commits 生成更新说明。

## 0.1.0 (2026-12-05)

### 新功能

- add article themes, custom CSS, and built-in QR/diff blocks ([7b608a2](https://github.com/canvascat/mdx-editor/commit/7b608a2b1de03a8de8006f1a3d8cd329a57d7025))
- add File System Access API workspace ([6b5f7cf](https://github.com/canvascat/mdx-editor/commit/6b5f7cfcfe481cbcefc58ceb6ed886ab35141c06))
- add GitHub as an image host provider ([63cf5bd](https://github.com/canvascat/mdx-editor/commit/63cf5bd48b39084e5950bbe3cbb23e64dd4ea7e3))
- add image host settings and upload local images on insert ([1906228](https://github.com/canvascat/mdx-editor/commit/1906228bce87593620e925a4cd38176ba1b27418))
- add original typography themes and preview components ([6cd0363](https://github.com/canvascat/mdx-editor/commit/6cd03638b823f4cbdcfb45e95d216809f9971543))
- add shadcn/ui, Sätteri preview, CodeMirror 6, and PWA ([4c234e5](https://github.com/canvascat/mdx-editor/commit/4c234e5b3117e544e49bba0cb45457632af9c35c))
- add typography settings to the appearance page ([65be986](https://github.com/canvascat/mdx-editor/commit/65be9860e9d695e1321e8abedd3a72a890b603ab))
- add WeChat typography and one-click copy ([7323757](https://github.com/canvascat/mdx-editor/commit/7323757ac54901f6a94e57a1af944bb7e479b926))
- adopt a Cursor-style sidebar and status bar ([de946d0](https://github.com/canvascat/mdx-editor/commit/de946d0fe05f5c684b5b27aba713a3638af9f9d0))
- allow scripts in the isolated srcdoc preview ([4fd25a3](https://github.com/canvascat/mdx-editor/commit/4fd25a3cea37c8a5139f79efca32299719b4d339))
- evaluate MDX with a built-in component registry ([99f0073](https://github.com/canvascat/mdx-editor/commit/99f0073ba0e6bc2f05f2ac80120bcddb9a4ba983))
- export Markdown, HTML, and PDF from the status bar ([a76e0c5](https://github.com/canvascat/mdx-editor/commit/a76e0c5b0145121189412735b787c7ff9b58e38f))
- format Markdown and CSS in the editor with Prettier ([74bd2dd](https://github.com/canvascat/mdx-editor/commit/74bd2dd94569d4492f81be630b2551ab1f641383))
- highlight preview code blocks with Shiki ([137be05](https://github.com/canvascat/mdx-editor/commit/137be0582424160b00d9acdec5daa5259fb95e42))
- isolate article preview styles in a srcdoc iframe ([06c8ea9](https://github.com/canvascat/mdx-editor/commit/06c8ea90d87ca02e6f87c33689301644b3c651b6))
- make the sidebar resizable and auto-collapse when narrow ([d247533](https://github.com/canvascat/mdx-editor/commit/d247533c761d451376d8b2b77c840feca9ce1fc6))
- move themes and components into settings ([9a8b647](https://github.com/canvascat/mdx-editor/commit/9a8b647f757bba4a5d4ab6f0c1947c40afb0e9a4))
- open the user guide as a read-only MDX document ([e736258](https://github.com/canvascat/mdx-editor/commit/e7362586cb1be61c4d6a1bd9b203b34f0264bfb0))
- preview built-in components from the sidebar ([7bb3ccf](https://github.com/canvascat/mdx-editor/commit/7bb3ccf073b831ee21fe05f95af9a38674a76a8c))
- remove the insert-plus button from component items ([4f45713](https://github.com/canvascat/mdx-editor/commit/4f457133a255b4e6f026e4734937c3b60fb74e21))
- render math with KaTeX in preview, export, and WeChat copy ([978ccb8](https://github.com/canvascat/mdx-editor/commit/978ccb8dd810a94a3a3b24eb8f0263ee255ad2d1))
- restyle settings and open themes or components as editor tabs ([91c77c3](https://github.com/canvascat/mdx-editor/commit/91c77c31e007523393748fdb0cc989f1ac2d51bc))
- show an empty state when no workspace is open ([aaf336d](https://github.com/canvascat/mdx-editor/commit/aaf336df5a50cc2a1a6b82fa4419ea2543e17839))
- show image host status in the editor status bar ([e3d84b7](https://github.com/canvascat/mdx-editor/commit/e3d84b74941dcfb80be3ea54766c83026fc720dd))
- switch preview themes in the status bar and open theme CSS in the editor ([43f0eba](https://github.com/canvascat/mdx-editor/commit/43f0eba108fbfa14aa2c8055e699a84d4fe54b18))
- switch workspaces from the sidebar title ([bc9a423](https://github.com/canvascat/mdx-editor/commit/bc9a4231d15f8c1109f185b25c43bcc87da66346))
- sync scrolling between the editor and preview ([4489aef](https://github.com/canvascat/mdx-editor/commit/4489aefa1c4a8c3aa42875b801cb101f982c8cfa))
- use a single stacked sidebar for themes, components, and workspaces ([1ca72ea](https://github.com/canvascat/mdx-editor/commit/1ca72eae9c6c5be16dcf871a85714abaa57038f6))
- use the official MDX logo as the site icon ([58cdf09](https://github.com/canvascat/mdx-editor/commit/58cdf09344788b3212453ca1cde0976fe221f215))

### 修复

- explain ImgBB 103 forbidden errors clearly ([6a4d3c5](https://github.com/canvascat/mdx-editor/commit/6a4d3c5074efb9ec0690cedc31a64de33d542527))
- polish the editor fold gutter and placeholder ([cd48e85](https://github.com/canvascat/mdx-editor/commit/cd48e853a29285a8247dfc9a0bdc6c717cc82b37))
- show image host details in the status bar tooltip ([ca424d3](https://github.com/canvascat/mdx-editor/commit/ca424d3343789130960921066dc7ff405c9e875d))
- show only the image host provider in the status bar ([098288e](https://github.com/canvascat/mdx-editor/commit/098288ea233eb441d464317303458855d81b1b27))
- silence preview and theme script console errors ([68434b6](https://github.com/canvascat/mdx-editor/commit/68434b64916e50d2397fcb55f82aa4cea379101b))
- wrap workspace switcher labels in a menu group ([e2b317b](https://github.com/canvascat/mdx-editor/commit/e2b317b197cccee1046341bd9d113f2ce1fd91ce))

### 重构

- store built-in article themes as CSS files ([f1174bc](https://github.com/canvascat/mdx-editor/commit/f1174bca54f91541cdb8a092315629b9abab26cc))

## [Unreleased]

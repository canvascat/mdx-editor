export type ArticleTheme = {
	id: string;
	name: string;
	description: string;
	css: string;
};

export const ARTICLE_COMPONENT_CSS = `
.mdx-qr {
	margin: 1.2em 0;
	text-align: center;
}
.mdx-qr img {
	display: inline-block;
	margin: 0 auto;
	background: #ffffff;
	padding: 6px;
	border-radius: 4px;
}
.mdx-qr figcaption {
	margin-top: 0.4em;
	font-size: 13px;
	color: #888888;
	letter-spacing: 0;
	word-break: break-all;
}
.mdx-qr-card {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
	margin: 1.2em 0;
	padding: 14px 16px;
	border: 1px solid #ececec;
	border-radius: 8px;
	background: #fafafa;
	text-align: left;
}
.mdx-qr-card-text { min-width: 0; flex: 1; }
.mdx-qr-card-title {
	font-size: 16px;
	font-weight: 600;
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
}
.mdx-qr-card-url {
	margin-top: 6px;
	font-size: 13px;
	color: #888888;
	word-break: break-all;
	letter-spacing: 0;
}
.mdx-qr-card img {
	display: block;
	flex-shrink: 0;
	margin: 0;
	background: #ffffff;
	padding: 4px;
	border-radius: 4px;
}
.mdx-figure { margin: 1em 0; text-align: center; }
.mdx-figure img { margin: 0 auto; }
.mdx-figure figcaption {
	margin-top: 0.4em;
	font-size: 13px;
	color: #888888;
	letter-spacing: 0;
}
.mdx-diff {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 13px;
	line-height: 1.55;
	letter-spacing: 0;
	text-align: left;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	margin: 1em 0;
	padding: 8px 0;
	word-break: normal;
}
.mdx-diff-line { padding: 0 12px; white-space: pre; }
.mdx-diff-add { background: #e7f6ed; color: #0a7a36; }
.mdx-diff-del { background: #fdecec; color: #c02a2a; }
.mdx-diff-hunk { background: #eef3fb; color: #576b95; }
.mdx-diff-file { color: #666666; font-weight: 600; }
.mdx-code { position: relative; padding-top: 28px !important; }
.mdx-code-tools {
	position: absolute;
	top: 10px;
	left: 12px;
	display: flex;
	gap: 6px;
}
.mdx-code-dot {
	display: block;
	width: 10px;
	height: 10px;
	border-radius: 50%;
}
.mdx-code-dot-red { background: #ff5f56; }
.mdx-code-dot-yellow { background: #ffbd2e; }
.mdx-code-dot-green { background: #27c93f; }
.mdx-callout {
	margin: 1em 0;
	padding: 10px 14px 12px;
	border-radius: 6px;
	border-left: 4px solid #94a3b8;
	background: #f8fafc;
	color: #334155;
	text-align: left;
	letter-spacing: 0;
}
.mdx-callout-title {
	display: flex;
	align-items: center;
	gap: 6px;
	font-weight: 600;
	font-size: 15px;
	margin: 0 0 6px;
	line-height: 1.4;
}
.mdx-callout-content > *:last-child { margin-bottom: 0; }
.mdx-callout-note, .mdx-callout-info {
	border-left-color: #3b82f6;
	background: #eff6ff;
	color: #1e3a5f;
}
.mdx-callout-tip, .mdx-callout-hint, .mdx-callout-important {
	border-left-color: #0d9488;
	background: #f0fdfa;
	color: #134e4a;
}
.mdx-callout-warning, .mdx-callout-attention, .mdx-callout-caution {
	border-left-color: #d97706;
	background: #fffbeb;
	color: #78350f;
}
.mdx-callout-error, .mdx-callout-danger, .mdx-callout-failure, .mdx-callout-bug {
	border-left-color: #dc2626;
	background: #fef2f2;
	color: #7f1d1d;
}
.mdx-callout-success, .mdx-callout-check, .mdx-callout-done {
	border-left-color: #16a34a;
	background: #f0fdf4;
	color: #14532d;
}
.mdx-callout-question, .mdx-callout-help, .mdx-callout-faq {
	border-left-color: #7c3aed;
	background: #f5f3ff;
	color: #4c1d95;
}
`;

export const ARTICLE_THEMES: ArticleTheme[] = [
	{
		id: "default",
		name: "默认",
		description: "干净的无衬线正文",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 16px;
	line-height: 1.75;
	letter-spacing: 0.034em;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
`,
	},
	{
		id: "serif",
		name: "衬线",
		description: "更适合长文阅读",
		css: `
& {
	font-family: "Noto Serif SC", "Songti SC", "Source Han Serif SC", "Georgia", "Times New Roman", serif;
	font-size: 17px;
	line-height: 1.85;
	letter-spacing: 0.02em;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
h1, h2, h3, h4, h5, h6 {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-weight: 600;
}
h1 { font-size: 26px; }
code, pre, .mdx-diff {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	letter-spacing: 0;
}
`,
	},
	{
		id: "minimal",
		name: "极简",
		description: "留白更多，标题更轻",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 17px;
	line-height: 1.9;
	letter-spacing: 0.02em;
	text-align: left;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
& { text-align: left; }
h1, h2, h3, h4, h5, h6 { font-weight: 500; }
h1 { font-size: 26px; margin: 0 0 1em; }
h2 { font-size: 20px; margin: 2em 0 0.8em; }
h3 { font-size: 17px; margin: 1.6em 0 0.7em; }
p { margin: 0 0 1.2em; }
blockquote {
	border-left-color: #ececec;
	color: #888888;
}
`,
	},
	{
		id: "note-blue",
		name: "笔记蓝",
		description: "蓝下划线标题，适合技术笔记",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 16px;
	line-height: 1.8;
	letter-spacing: 0.02em;
	color: #2c3e50;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
& { color: #2c3e50; background: #ffffff; }
h1, h2, h3, h4, h5, h6 { color: #1d2129; }
h1 { font-size: 26px; text-align: left; margin-bottom: 0.6em; }
h2 {
	font-size: 20px;
	padding-bottom: 6px;
	border-bottom: 2px solid #3b82f6;
	width: fit-content;
	max-width: 100%;
}
h3 { color: #2563eb; }
a { color: #2563eb; }
blockquote {
	background: #f4f8ff;
	border-left: 3px solid #3b82f6;
	padding: 8px 14px;
	color: #3f4a5a;
	border-radius: 0 4px 4px 0;
}
code { background: #eef3fb; color: #1e40af; }
pre { background: #f4f6f9; }
strong { color: #1d2129; }
`,
	},
	{
		id: "cinnabar",
		name: "朱红",
		description: "标题居中，重点用朱红标出",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 16px;
	line-height: 1.8;
	letter-spacing: 0.03em;
	color: #2a2a2a;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
& { color: #2a2a2a; }
h1 {
	text-align: center;
	font-size: 26px;
	font-weight: 700;
	margin: 0.4em 0 1em;
}
h2 {
	text-align: center;
	font-size: 20px;
	padding-bottom: 8px;
	border-bottom: 1px solid #f0c8c2;
}
h3 { color: #9f1239; }
strong { color: #b91c1c; }
em { color: #9f1239; }
a { color: #b91c1c; }
blockquote {
	border-left: 3px solid #b91c1c;
	background: #fff7f6;
	padding: 8px 14px;
	color: #6b2b2b;
}
hr { border-top: 1px solid #f0c8c2; }
th { background: #fff1f0; }
`,
	},
	{
		id: "clear-cyan",
		name: "清青",
		description: "浅青背景，标题用青绿色",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 16px;
	line-height: 1.8;
	letter-spacing: 0.03em;
	color: #1f2937;
	background: #f7fbfc;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
& { color: #1f2937; background: #f7fbfc; }
h1, h2, h3, h4, h5, h6 { color: #0f766e; }
h1 { font-size: 26px; }
h2 {
	padding-left: 10px;
	border-left: 4px solid #14b8a6;
}
a { color: #0f766e; }
blockquote {
	background: #edf8f6;
	border-left: 3px solid #14b8a6;
	padding: 8px 14px;
	color: #334155;
}
code { background: #e6f4f1; color: #0f766e; }
pre { background: #eef6f5; }
hr { border-top: 1px dashed #99f6e4; }
`,
	},
	{
		id: "dusk-purple",
		name: "暮紫",
		description: "紫色描边标题，字距略松",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 16px;
	line-height: 1.85;
	letter-spacing: 0.06em;
	color: #2e2a36;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
& { color: #2e2a36; letter-spacing: 0.06em; }
h1, h2, h3, h4, h5, h6 {
	color: #3b0764;
	letter-spacing: 0.04em;
}
h1 { font-size: 24px; }
h2 {
	padding-left: 12px;
	border-left: 4px solid #7c3aed;
}
a { color: #6d28d9; }
strong { color: #5b21b6; }
blockquote {
	background: #f6f2ff;
	border-left: 3px solid #7c3aed;
	padding: 8px 14px;
	color: #4c1d95;
}
code { background: #f3e8ff; color: #5b21b6; letter-spacing: 0; }
pre { background: #f5f3ff; letter-spacing: 0; }
hr { border-top: 1px solid #ddd6fe; }
th { background: #f5f3ff; }
`,
	},
	{
		id: "ink",
		name: "墨黑",
		description: "深色标题前缀，偏技术文档",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 16px;
	line-height: 1.75;
	letter-spacing: 0.02em;
	color: #1f1f1f;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
& { color: #1f1f1f; }
h1 {
	font-size: 22px;
	font-weight: 700;
	padding-top: 0.4em;
	border-top: 2px solid #171717;
}
h2 {
	font-size: 18px;
	font-weight: 700;
	display: inline-block;
	padding: 0;
	margin-bottom: 0.5em;
}
h2::before {
	content: "▸ ";
	color: #171717;
	font-weight: 700;
}
h3 { font-size: 16px; color: #171717; }
a { color: #171717; text-decoration: underline; text-underline-offset: 3px; }
blockquote {
	border-left: 3px solid #171717;
	background: #f4f4f5;
	padding: 8px 14px;
	color: #3f3f46;
}
code { background: #f4f4f5; color: #171717; }
pre { background: #f4f4f5; }
th { background: #f4f4f5; }
hr { border-top: 1px solid #d4d4d8; }
`,
	},
	{
		id: "pine",
		name: "松绿",
		description: "森林绿强调，标题带小节标记",
		css: `
& {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
	font-size: 16px;
	line-height: 1.8;
	letter-spacing: 0.02em;
	color: #1f2933;
}
& {
	background: #ffffff;
	color: #3f3f3f;
	text-align: justify;
	word-break: break-word;
}
h1, h2, h3, h4, h5, h6 {
	color: #262626;
	line-height: 1.4;
	letter-spacing: 0;
	text-align: left;
}
h1 { font-size: 24px; font-weight: 600; margin: 0 0 0.8em; }
h2 { font-size: 20px; font-weight: 600; margin: 1.6em 0 0.7em; }
h3 { font-size: 17px; font-weight: 600; margin: 1.4em 0 0.6em; }
h4, h5, h6 { font-size: 16px; font-weight: 600; margin: 1.2em 0 0.5em; }
p { margin: 0 0 1em; }
a { color: #576b95; text-decoration: none; }
strong { font-weight: 600; color: #262626; }
em { font-style: italic; }
blockquote {
	margin: 1em 0;
	padding: 0.25em 0 0.25em 0.9em;
	color: #666666;
	border-left: 3px solid #d0d0d0;
}
code {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	font-size: 14px;
	background: #f3f3f3;
	padding: 0.1em 0.35em;
	border-radius: 3px;
}
pre {
	margin: 1em 0;
	padding: 12px 14px;
	background: #f7f7f7;
	border-radius: 4px;
	overflow-x: auto;
	line-height: 1.6;
	letter-spacing: 0;
	text-align: left;
	word-break: normal;
	white-space: pre;
}
pre code {
	background: transparent;
	padding: 0;
	font-size: 13px;
	border-radius: 0;
}
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li { margin: 0.25em 0; }
img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
table { border-collapse: collapse; margin: 1em 0; width: 100%; font-size: 15px; text-align: left; }
th, td { border: 1px solid #d9d9d9; padding: 0.4em 0.6em; }
th { background: #f5f5f5; font-weight: 600; }
hr { border: none; border-top: 1px solid #e5e5e5; margin: 1.6em 0; }
& { color: #1f2933; }
h1, h2, h3, h4, h5, h6 { color: #14532d; }
h1 { font-size: 26px; }
h2 {
	padding-bottom: 6px;
	border-bottom: 1px solid #bbf7d0;
}
h3::before {
	content: "§ ";
	color: #059669;
	font-weight: 600;
}
a { color: #047857; }
strong { color: #14532d; }
blockquote {
	background: #f0fdf4;
	border-left: 3px solid #059669;
	padding: 8px 14px;
	color: #166534;
}
code { background: #ecfdf5; color: #047857; }
pre { background: #f0fdf4; }
hr { border-top: 1px solid #bbf7d0; }
th { background: #ecfdf5; }
`,
	},
];

export const DEFAULT_ARTICLE_THEME_ID = "default";

export function getArticleTheme(id: string): ArticleTheme {
	return ARTICLE_THEMES.find((theme) => theme.id === id) ?? ARTICLE_THEMES[0];
}

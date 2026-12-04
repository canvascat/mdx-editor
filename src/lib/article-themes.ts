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
.mdx-diff-line {
	padding: 0 12px;
	white-space: pre;
}
.mdx-diff-add {
	background: #e7f6ed;
	color: #0a7a36;
}
.mdx-diff-del {
	background: #fdecec;
	color: #c02a2a;
}
.mdx-diff-hunk {
	background: #eef3fb;
	color: #576b95;
}
.mdx-diff-file {
	color: #666666;
	font-weight: 600;
}
`.trim();

const SHARED_ARTICLE_CSS = `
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
`.trim();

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
${SHARED_ARTICLE_CSS}
`.trim(),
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
${SHARED_ARTICLE_CSS}
h1, h2, h3, h4, h5, h6 {
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", sans-serif;
	font-weight: 600;
}
h1 { font-size: 26px; }
code, pre, .mdx-diff {
	font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
	letter-spacing: 0;
}
`.trim(),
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
${SHARED_ARTICLE_CSS}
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
`.trim(),
	},
];

export const DEFAULT_ARTICLE_THEME_ID = "default";

export function getArticleTheme(id: string): ArticleTheme {
	return ARTICLE_THEMES.find((theme) => theme.id === id) ?? ARTICLE_THEMES[0];
}

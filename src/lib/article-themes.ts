import componentCss from "@/themes/components.css?raw";
import defaultCss from "@/themes/default.css?raw";
import serifCss from "@/themes/serif.css?raw";
import minimalCss from "@/themes/minimal.css?raw";
import noteBlueCss from "@/themes/note-blue.css?raw";
import cinnabarCss from "@/themes/cinnabar.css?raw";
import clearCyanCss from "@/themes/clear-cyan.css?raw";
import duskPurpleCss from "@/themes/dusk-purple.css?raw";
import inkCss from "@/themes/ink.css?raw";
import pineCss from "@/themes/pine.css?raw";

export type ArticleTheme = {
	id: string;
	name: string;
	description: string;
	css: string;
};

export const ARTICLE_COMPONENT_CSS = componentCss;

export const ARTICLE_THEMES: ArticleTheme[] = [
	{
		id: "default",
		name: "默认",
		description: "干净的无衬线正文",
		css: defaultCss,
	},
	{
		id: "serif",
		name: "衬线",
		description: "更适合长文阅读",
		css: serifCss,
	},
	{
		id: "minimal",
		name: "极简",
		description: "留白更多，标题更轻",
		css: minimalCss,
	},
	{
		id: "note-blue",
		name: "笔记蓝",
		description: "蓝下划线标题，适合技术笔记",
		css: noteBlueCss,
	},
	{
		id: "cinnabar",
		name: "朱红",
		description: "标题居中，重点用朱红标出",
		css: cinnabarCss,
	},
	{
		id: "clear-cyan",
		name: "清青",
		description: "浅青背景，标题用青绿色",
		css: clearCyanCss,
	},
	{
		id: "dusk-purple",
		name: "暮紫",
		description: "紫色描边标题，字距略松",
		css: duskPurpleCss,
	},
	{
		id: "ink",
		name: "墨黑",
		description: "深色标题前缀，偏技术文档",
		css: inkCss,
	},
	{
		id: "pine",
		name: "松绿",
		description: "森林绿强调，标题带小节标记",
		css: pineCss,
	},
];

export const DEFAULT_ARTICLE_THEME_ID = "default";

export function getArticleTheme(id: string): ArticleTheme {
	return ARTICLE_THEMES.find((theme) => theme.id === id) ?? ARTICLE_THEMES[0];
}

import { getArticleTheme } from "@/lib/article-themes";
import { getBuiltinComponentExample } from "@/lib/builtin-component-examples";
import guideSource from "@/guide.mdx?raw";
import { SAMPLE_DOCUMENT } from "@/lib/sample-document";
import changelogSource from "../../CHANGELOG.md?raw";

export type EditorDocument =
	| { kind: "article" }
	| { kind: "theme"; id: string }
	| { kind: "custom-css" }
	| { kind: "component"; id: string }
	| { kind: "guide" }
	| { kind: "welcome" }
	| { kind: "changelog" };

export type HelpDocKind = "guide" | "welcome" | "changelog";

export const HELP_DOCS: ReadonlyArray<{
	id: HelpDocKind;
	kind: HelpDocKind;
	label: string;
	fileName: string;
	source: string;
}> = [
	{
		id: "guide",
		kind: "guide",
		label: "使用指南",
		fileName: "使用指南.mdx",
		source: guideSource,
	},
	{
		id: "welcome",
		kind: "welcome",
		label: "欢迎",
		fileName: "欢迎.md",
		source: SAMPLE_DOCUMENT,
	},
	{
		id: "changelog",
		kind: "changelog",
		label: "更新日志",
		fileName: "更新日志.md",
		source: changelogSource,
	},
];

export function isHelpDocument(
	document: EditorDocument,
): document is Extract<EditorDocument, { kind: HelpDocKind }> {
	return document.kind === "guide" || document.kind === "welcome" || document.kind === "changelog";
}

export function getHelpDoc(kind: HelpDocKind) {
	return HELP_DOCS.find((item) => item.kind === kind) ?? HELP_DOCS[0];
}

export type EditorDocumentContent = {
	value: string;
	language: "markdown" | "css";
	readOnly: boolean;
};

export const GUIDE_FILE_NAME = "使用指南.mdx";

export function getEditorDocumentLabel(document: EditorDocument): string | null {
	if (document.kind === "article") {
		return null;
	}
	if (document.kind === "custom-css") {
		return "自定义.css";
	}
	if (document.kind === "component") {
		return `${getBuiltinComponentExample(document.id).name}.mdx`;
	}
	if (isHelpDocument(document)) {
		return getHelpDoc(document.kind).fileName;
	}
	return `${getArticleTheme(document.id).name}.css`;
}

export function getEditorDocumentHint(document: EditorDocument): string | null {
	if (document.kind === "theme") {
		return "内置主题，无法修改";
	}
	if (document.kind === "component") {
		return "内置组件，无法修改";
	}
	if (isHelpDocument(document)) {
		return `${getHelpDoc(document.kind).label}，无法修改`;
	}
	if (document.kind === "custom-css") {
		return "可编辑，会用于预览和复制到公众号";
	}
	return null;
}

export function getEditorDocumentStatus(document: EditorDocument): string | null {
	if (document.kind === "custom-css") {
		return "已保存到浏览器";
	}
	if (document.kind === "theme" || document.kind === "component" || isHelpDocument(document)) {
		return "只读";
	}
	return null;
}

export function isViewingArticle(document: EditorDocument): boolean {
	return document.kind === "article";
}

export function isGuideOpen(document: EditorDocument): boolean {
	return document.kind === "guide";
}

export function getEditorDocumentContent(
	document: EditorDocument,
	article: string,
	customCss: string,
): EditorDocumentContent {
	if (document.kind === "custom-css") {
		return { value: customCss, language: "css", readOnly: false };
	}
	if (document.kind === "theme") {
		return {
			value: getArticleTheme(document.id).css.trim(),
			language: "css",
			readOnly: true,
		};
	}
	if (document.kind === "component") {
		return {
			value: getBuiltinComponentExample(document.id).source,
			language: "markdown",
			readOnly: true,
		};
	}
	if (isHelpDocument(document)) {
		return {
			value: getHelpDoc(document.kind).source,
			language: "markdown",
			readOnly: true,
		};
	}
	return { value: article, language: "markdown", readOnly: false };
}

export function getPreviewSource(document: EditorDocument, article: string): string {
	if (document.kind === "component") {
		return getBuiltinComponentExample(document.id).source;
	}
	if (isHelpDocument(document)) {
		return getHelpDoc(document.kind).source;
	}
	return article;
}

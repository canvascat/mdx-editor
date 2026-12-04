import { getArticleTheme } from "@/lib/article-themes";
import { getBuiltinComponentExample } from "@/lib/builtin-component-examples";
import guideSource from "@/guide.mdx?raw";

export type EditorDocument =
	| { kind: "article" }
	| { kind: "theme"; id: string }
	| { kind: "custom-css" }
	| { kind: "component"; id: string }
	| { kind: "guide" };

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
	if (document.kind === "guide") {
		return GUIDE_FILE_NAME;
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
	if (document.kind === "guide") {
		return "使用指南，无法修改";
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
	if (document.kind === "theme" || document.kind === "component" || document.kind === "guide") {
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

export function isEditorDocumentOpen(document: EditorDocument, themeId: string): boolean {
	return document.kind === "theme" && document.id === themeId;
}

export function isComponentOpen(document: EditorDocument, componentId: string): boolean {
	return document.kind === "component" && document.id === componentId;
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
	if (document.kind === "guide") {
		return {
			value: guideSource,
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
	if (document.kind === "guide") {
		return guideSource;
	}
	return article;
}

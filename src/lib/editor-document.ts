import { getArticleTheme } from "@/lib/article-themes";

export type EditorDocument =
	| { kind: "article" }
	| { kind: "theme"; id: string }
	| { kind: "custom-css" };

export function getEditorDocumentLabel(document: EditorDocument): string | null {
	if (document.kind === "article") {
		return null;
	}
	if (document.kind === "custom-css") {
		return "自定义.css";
	}
	return `${getArticleTheme(document.id).name}.css`;
}

export function getEditorDocumentHint(document: EditorDocument): string | null {
	if (document.kind === "theme") {
		return "内置主题，无法修改";
	}
	if (document.kind === "custom-css") {
		return "可编辑，会用于预览和复制到公众号";
	}
	return null;
}

export function isEditorDocumentOpen(document: EditorDocument, themeId: string): boolean {
	return document.kind === "theme" && document.id === themeId;
}

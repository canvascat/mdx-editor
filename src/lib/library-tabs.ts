import { ARTICLE_THEMES } from "@/lib/article-themes";
import { BUILTIN_COMPONENT_EXAMPLES } from "@/lib/builtin-component-examples";
import { HELP_DOCS, type EditorDocument } from "@/lib/editor-document";

export type LibraryTab = {
	id: string;
	label: string;
	kind: "theme" | "custom-css" | "component" | "guide" | "welcome" | "changelog";
};

export const CUSTOM_CSS_TAB_ID = "custom-css";

export function getThemeLibraryTabs(): LibraryTab[] {
	return [
		...ARTICLE_THEMES.map((theme) => ({
			id: theme.id,
			label: `${theme.name}.css`,
			kind: "theme" as const,
		})),
		{
			id: CUSTOM_CSS_TAB_ID,
			label: "自定义.css",
			kind: "custom-css" as const,
		},
	];
}

export function getComponentLibraryTabs(): LibraryTab[] {
	return BUILTIN_COMPONENT_EXAMPLES.map((item) => ({
		id: item.id,
		label: `${item.name}.mdx`,
		kind: "component" as const,
	}));
}

export function getHelpLibraryTabs(): LibraryTab[] {
	return HELP_DOCS.map((item) => ({
		id: item.id,
		label: item.fileName,
		kind: item.kind,
	}));
}

export function getLibraryTabId(document: EditorDocument): string | null {
	if (document.kind === "theme") {
		return document.id;
	}
	if (document.kind === "custom-css") {
		return CUSTOM_CSS_TAB_ID;
	}
	if (document.kind === "component") {
		return document.id;
	}
	if (document.kind === "guide" || document.kind === "welcome" || document.kind === "changelog") {
		return document.kind;
	}
	return null;
}

export function documentFromLibraryTab(tab: LibraryTab): EditorDocument {
	if (tab.kind === "custom-css") {
		return { kind: "custom-css" };
	}
	if (tab.kind === "component") {
		return { kind: "component", id: tab.id };
	}
	if (tab.kind === "guide" || tab.kind === "welcome" || tab.kind === "changelog") {
		return { kind: tab.kind };
	}
	return { kind: "theme", id: tab.id };
}

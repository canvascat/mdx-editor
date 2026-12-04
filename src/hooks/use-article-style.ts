import { useEffect, useMemo, useState } from "react";
import {
	ARTICLE_COMPONENT_CSS,
	ARTICLE_THEMES,
	DEFAULT_ARTICLE_THEME_ID,
	getArticleTheme,
} from "@/lib/article-themes";
import { scopeCss } from "@/lib/scope-css";

const STORAGE_KEY = "mdx-editor.article-style";

export type ArticleStyleState = {
	themeId: string;
	customCss: string;
	themes: typeof ARTICLE_THEMES;
	previewCss: string;
	wechatCss: string;
	setThemeId: (id: string) => void;
	setCustomCss: (css: string) => void;
};

export function useArticleStyle(): ArticleStyleState {
	const [themeId, setThemeId] = useState(readStoredThemeId);
	const [customCss, setCustomCss] = useState(readStoredCustomCss);

	useEffect(() => {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ themeId, customCss }));
	}, [customCss, themeId]);

	const previewCss = useMemo(
		() => composeCss(themeId, customCss, ".markdown-preview"),
		[customCss, themeId],
	);
	const wechatCss = useMemo(
		() => composeCss(themeId, customCss, ".wechat-article"),
		[customCss, themeId],
	);

	return {
		themeId,
		customCss,
		themes: ARTICLE_THEMES,
		previewCss,
		wechatCss,
		setThemeId,
		setCustomCss,
	};
}

function readStoredStyle(): { themeId: string; customCss: string } {
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) {
			return { themeId: DEFAULT_ARTICLE_THEME_ID, customCss: "" };
		}
		const parsed = JSON.parse(raw) as { themeId?: unknown; customCss?: unknown };
		const themeId =
			typeof parsed.themeId === "string" &&
			ARTICLE_THEMES.some((theme) => theme.id === parsed.themeId)
				? parsed.themeId
				: DEFAULT_ARTICLE_THEME_ID;
		const customCss = typeof parsed.customCss === "string" ? parsed.customCss : "";
		return { themeId, customCss };
	} catch {
		return { themeId: DEFAULT_ARTICLE_THEME_ID, customCss: "" };
	}
}

function readStoredThemeId(): string {
	return readStoredStyle().themeId;
}

function readStoredCustomCss(): string {
	return readStoredStyle().customCss;
}

function composeCss(themeId: string, customCss: string, scope: string): string {
	const theme = getArticleTheme(themeId);
	return scopeCss(`${theme.css}\n${ARTICLE_COMPONENT_CSS}\n${customCss}`, scope);
}
